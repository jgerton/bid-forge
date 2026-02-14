import { useState, useEffect } from 'react';
import type { BidRequest, BidResponse, BidDocument } from './types';
import { createBid, downloadPdf, updateBid, listBids } from './api';
import BidForm from './components/BidForm';
import BidPreview from './components/BidPreview';
import BidHistory from './components/BidHistory';
import { LoadingState, ErrorState } from './components/LoadingState';
import ModelSelector from './components/ModelSelector';

function App() {
  const [currentBid, setCurrentBid] = useState<BidResponse | null>(null);
  const [bidHistory, setBidHistory] = useState<BidResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modelProvider, setModelProvider] = useState<string>('mock');

  useEffect(() => {
    loadBidHistory();
  }, []);

  async function loadBidHistory() {
    try {
      const bids = await listBids();
      setBidHistory(bids);
    } catch {
      // Silently fail — history is non-critical
    }
  }

  async function handleSubmit(data: BidRequest) {
    setIsLoading(true);
    setError(null);

    try {
      const bid = await createBid({ ...data, model_provider: modelProvider });
      setCurrentBid(bid);
      setBidHistory((prev) => [bid, ...prev]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDownloadPdf() {
    if (!currentBid) return;

    try {
      const blob = await downloadPdf(currentBid.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bid-${currentBid.output.bid_number}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to download PDF');
    }
  }

  async function handleSaveBid(updatedOutput: BidDocument) {
    if (!currentBid) return;

    try {
      const updated = await updateBid(currentBid.id, updatedOutput);
      setCurrentBid(updated);
      setBidHistory((prev) =>
        prev.map((b) => (b.id === updated.id ? updated : b))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save changes');
    }
  }

  function handleNewBid() {
    setCurrentBid(null);
    setError(null);
  }

  function handleSelectBid(bid: BidResponse) {
    setCurrentBid(bid);
    setError(null);
  }

  return (
    <div className="app">
      <header>
        <h1>BidForge</h1>
        <p>AI-Powered Bid Generator for Alaska Contractors</p>
        {!currentBid && (
          <ModelSelector
            value={modelProvider}
            onChange={setModelProvider}
            disabled={isLoading}
          />
        )}
      </header>
      <main>
        {error && (
          <ErrorState
            message={error}
            onDismiss={() => setError(null)}
            onRetry={currentBid ? undefined : () => setError(null)}
          />
        )}

        {isLoading && <LoadingState />}

        {currentBid ? (
          <BidPreview
            bid={currentBid}
            onDownloadPdf={handleDownloadPdf}
            onNewBid={handleNewBid}
            onSave={handleSaveBid}
          />
        ) : (
          <>
            <BidForm
              onSubmit={handleSubmit}
              isLoading={isLoading}
              modelProvider={modelProvider}
            />
            {bidHistory.length > 0 && (
              <BidHistory
                bids={bidHistory}
                onSelect={handleSelectBid}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
