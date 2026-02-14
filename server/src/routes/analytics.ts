import { Router } from 'express';
import type { Request, Response } from 'express';
import type Database from 'better-sqlite3';

export function createAnalyticsRouter(db: Database.Database): Router {
  const router = Router();

  /**
   * GET /api/analytics/costs
   * Returns cost analytics: all-time, this month, breakdown by provider/model
   */
  router.get('/costs', (_req: Request, res: Response) => {
    try {
      // Get period summaries
      const allTime = db
        .prepare('SELECT * FROM cost_analytics WHERE period = ?')
        .get('all_time') as any;

      const thisMonth = db
        .prepare("SELECT * FROM cost_analytics WHERE period LIKE 'month_%'")
        .all() as any[];

      const lastMonth = thisMonth[thisMonth.length - 1] || null;

      // Get breakdown by provider
      const byProvider = db
        .prepare(`
          SELECT
            model_provider,
            COUNT(*) as calls,
            SUM(cost_usd) as cost,
            ROUND(CAST(SUM(CASE WHEN success THEN 1 ELSE 0 END) AS FLOAT) / COUNT(*), 3) as success_rate,
            ROUND(AVG(latency_ms), 0) as avg_latency_ms
          FROM api_call_logs
          GROUP BY model_provider
        `)
        .all() as any[];

      // Get breakdown by model
      const byModel = db
        .prepare(`
          SELECT
            model_name,
            model_provider,
            COUNT(*) as calls,
            SUM(cost_usd) as cost,
            ROUND(CAST(SUM(CASE WHEN success THEN 1 ELSE 0 END) AS FLOAT) / COUNT(*), 3) as success_rate,
            ROUND(AVG(latency_ms), 0) as avg_latency_ms
          FROM api_call_logs
          GROUP BY model_name, model_provider
        `)
        .all() as any[];

      res.json({
        period: {
          all_time: allTime
            ? {
                total_calls: allTime.total_calls,
                total_cost_usd: Number(allTime.total_cost_usd.toFixed(2)),
                success_rate: Number((allTime.success_count / allTime.total_calls).toFixed(3)),
                avg_latency_ms: Math.round(allTime.avg_latency_ms),
              }
            : null,
          this_month: lastMonth
            ? {
                period: lastMonth.period,
                total_calls: lastMonth.total_calls,
                total_cost_usd: Number(lastMonth.total_cost_usd.toFixed(2)),
                success_rate: Number((lastMonth.success_count / lastMonth.total_calls).toFixed(3)),
                avg_latency_ms: Math.round(lastMonth.avg_latency_ms),
              }
            : null,
        },
        by_provider: byProvider.map((p) => ({
          provider: p.model_provider,
          calls: p.calls,
          cost: Number(p.cost.toFixed(2)),
          success_rate: p.success_rate,
          avg_latency_ms: p.avg_latency_ms,
        })),
        by_model: byModel.map((m) => ({
          model: m.model_name,
          provider: m.model_provider,
          calls: m.calls,
          cost: Number(m.cost.toFixed(2)),
          success_rate: m.success_rate,
          avg_latency_ms: m.avg_latency_ms,
        })),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      res.status(500).json({ error: 'Failed to fetch analytics', details: message });
    }
  });

  return router;
}
