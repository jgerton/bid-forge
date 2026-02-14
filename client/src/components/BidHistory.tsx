import type { BidResponse } from '../types';

interface BidHistoryProps {
  bids: BidResponse[];
  onSelect: (bid: BidResponse) => void;
}

function BidHistory({ bids, onSelect }: BidHistoryProps) {
  if (bids.length === 0) {
    return (
      <div className="bid-history">
        <h2>Bid History</h2>
        <p className="bid-history-empty">No bids yet. Create your first bid above.</p>
      </div>
    );
  }

  return (
    <div className="bid-history" role="list" aria-label="Bid History">
      <h2>Bid History</h2>
      {bids.map((bid) => (
        <div
          key={bid.id}
          className="bid-history-item"
          role="listitem"
          onClick={() => onSelect(bid)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelect(bid);
            }
          }}
          tabIndex={0}
        >
          <div className="bid-info">
            <div className="bid-title">{bid.output.project.title}</div>
            <div className="bid-meta">
              {bid.output.bid_number} | {new Date(bid.created_at).toLocaleDateString()} | {bid.model_used}
            </div>
          </div>
          <div className="bid-total">
            ${bid.output.cost_summary.total.toLocaleString()}
          </div>
        </div>
      ))}
    </div>
  );
}

export default BidHistory;
