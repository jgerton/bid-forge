import { Router } from 'express';
import type { Request, Response } from 'express';
import type Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import { insertBid, getBidById, updateBidOutput, listBids, logApiCall } from '../db.js';
import { getAdapter } from '../adapters/index.js';
import { withRetry } from '../adapters/retry.js';
import { generatePdf } from '../pdf/generator.js';
import type { BidRequest } from '../types.js';
import type { LoggingAdapter } from '../adapters/logging.js';

const REQUIRED_FIELDS: (keyof BidRequest)[] = [
  'project_type',
  'project_description',
  'project_location',
  'square_footage',
  'room_count',
  'start_date',
  'contractor_name',
  'contractor_license',
  'contractor_phone',
  'contractor_email',
  'contractor_address',
  'client_name',
  'property_address',
];

export function createBidsRouter(db: Database.Database): Router {
  const router = Router();

  router.get('/', (_req: Request, res: Response) => {
    const bids = listBids(db);
    res.json(bids);
  });

  router.post('/', async (req: Request, res: Response) => {
    const body = req.body as Partial<BidRequest>;

    const missing = REQUIRED_FIELDS.filter((f) => {
      const val = body[f];
      return val === undefined || val === null || val === '';
    });

    if (missing.length > 0) {
      res.status(400).json({
        error: 'Missing required fields',
        missing,
      });
      return;
    }

    const bidRequest = body as BidRequest;
    bidRequest.bid_id = uuidv4(); // Generate bid_id for tracking
    const provider = bidRequest.model_provider || process.env.MODEL_PROVIDER || 'mock';

    const adapter = getAdapter(provider, bidRequest) as any; // LoggingAdapter with routing

    try {
      const result = await withRetry(
        () => adapter.generateBid(bidRequest),
        { maxRetries: 2, baseDelayMs: 1000 }
      );
      const bidResponse = insertBid(db, bidRequest, result.document, adapter.provider);

      // Log the API call now that bid is inserted (foreign key OK)
      logApiCall(db, {
        bid_id: bidRequest.bid_id,
        model_provider: adapter.provider,
        model_name: adapter.modelName,
        usage: result.usage,
        latency_ms: adapter.latencyMs || 0,
        success: true,
      });

      res.status(201).json(bidResponse);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';

      // Log failed call
      if (bidRequest.bid_id) {
        try {
          logApiCall(db, {
            bid_id: bidRequest.bid_id,
            model_provider: provider || 'unknown',
            model_name: provider || 'unknown',
            usage: null,
            latency_ms: adapter.latencyMs || 0,
            success: false,
            error_message: message,
          });
        } catch (logErr) {
          // Silently fail on logging errors to not obscure the original error
        }
      }

      res.status(500).json({ error: 'Failed to generate bid', details: message });
    }
  });

  router.get('/:id', (req: Request, res: Response) => {
    const bid = getBidById(db, req.params.id);
    if (!bid) {
      res.status(404).json({ error: 'Bid not found' });
      return;
    }
    res.json(bid);
  });

  router.put('/:id', (req: Request, res: Response) => {
    const bid = getBidById(db, req.params.id);
    if (!bid) {
      res.status(404).json({ error: 'Bid not found' });
      return;
    }

    const updatedOutput = req.body;
    if (!updatedOutput || !updatedOutput.line_items || !updatedOutput.cost_summary) {
      res.status(400).json({ error: 'Invalid bid output: missing line_items or cost_summary' });
      return;
    }

    const result = updateBidOutput(db, req.params.id, updatedOutput);
    res.json(result);
  });

  router.get('/:id/pdf', async (req: Request, res: Response) => {
    const bid = getBidById(db, req.params.id);
    if (!bid) {
      res.status(404).json({ error: 'Bid not found' });
      return;
    }

    try {
      const pdfBuffer = await generatePdf(bid.output);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="bid-${bid.output.bid_number}.pdf"`
      );
      res.send(pdfBuffer);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      res.status(500).json({ error: 'Failed to generate PDF', details: message });
    }
  });

  return router;
}
