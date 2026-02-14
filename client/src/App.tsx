import { useState } from 'react';
import type { BidResponse } from './types';

function App() {
  const [currentBid, setCurrentBid] = useState<BidResponse | null>(null);

  return (
    <div className="app">
      <header>
        <h1>BidForge</h1>
        <p>AI-Powered Bid Generator for Alaska Contractors</p>
      </header>
      <main>
        {currentBid ? (
          <div>
            <button onClick={() => setCurrentBid(null)}>New Bid</button>
            <pre>{JSON.stringify(currentBid, null, 2)}</pre>
          </div>
        ) : (
          <p>Bid form coming soon...</p>
        )}
      </main>
    </div>
  );
}

export default App;
