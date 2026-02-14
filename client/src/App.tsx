import { useState } from 'react';
import type { BidRequest, BidResponse, BidDocument } from './types';
import { createBid, downloadPdf, updateBid } from './api';
import BidForm from './components/BidForm';
import BidPreview from './components/BidPreview';
import { LoadingState, ErrorState } from './components/LoadingState';
import ModelSelector from './components/ModelSelector';

function App() {
  const [currentBid, setCurrentBid] = useState<BidResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modelProvider, setModelProvider] = useState<string>('mock');

  async function handleSubmit(data: BidRequest) {
    setIsLoading(true);
    setError(null);

    try {
      const bid = await createBid({ ...data, model_provider: modelProvider });
      setCurrentBid(bid);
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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save changes');
    }
  }

  function handleNewBid() {
    setCurrentBid(null);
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
          <BidForm
            onSubmit={handleSubmit}
            isLoading={isLoading}
            modelProvider={modelProvider}
          />
        )}
      </main>
    </div>
  );
}

export default App;
