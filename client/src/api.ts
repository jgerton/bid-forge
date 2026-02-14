import type { BidRequest, BidResponse, BidDocument } from './types';

const API_BASE = '/api';

export async function createBid(data: BidRequest): Promise<BidResponse> {
  const res = await fetch(`${API_BASE}/bids`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(errorBody.error || `HTTP ${res.status}`);
  }

  return res.json();
}

export async function listBids(): Promise<BidResponse[]> {
  const res = await fetch(`${API_BASE}/bids`);

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(errorBody.error || `HTTP ${res.status}`);
  }

  return res.json();
}

export async function getBid(id: string): Promise<BidResponse> {
  const res = await fetch(`${API_BASE}/bids/${id}`);

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(errorBody.error || `HTTP ${res.status}`);
  }

  return res.json();
}

export async function updateBid(id: string, output: BidDocument): Promise<BidResponse> {
  const res = await fetch(`${API_BASE}/bids/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(output),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(errorBody.error || `HTTP ${res.status}`);
  }

  return res.json();
}

export async function downloadPdf(id: string): Promise<Blob> {
  const res = await fetch(`${API_BASE}/bids/${id}/pdf`);

  if (!res.ok) {
    throw new Error(`Failed to download PDF: HTTP ${res.status}`);
  }

  return res.blob();
}

export async function getModels(): Promise<{ providers: string[] }> {
  const res = await fetch(`${API_BASE}/models`);

  if (!res.ok) {
    throw new Error(`Failed to fetch models: HTTP ${res.status}`);
  }

  return res.json();
}
