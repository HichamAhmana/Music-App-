"use client";

import React, { useEffect, useState } from "react";

const API_BASE = "http://localhost:8000/api";

const endpoints = [
  { key: "albums", url: `${API_BASE}/albums/` },
  { key: "songs", url: `${API_BASE}/songs/` },
  { key: "artists", url: `${API_BASE}/artists/` },
];

type ApiData = Record<string, any>;

type FetchState = {
  loading: boolean;
  error: string | null;
  data: ApiData;
};

export default function TestApiPage() {
  const [state, setState] = useState<FetchState>({
    loading: true,
    error: null,
    data: {},
  });

  useEffect(() => {
    let cancelled = false;
    async function fetchAll() {
      setState((s) => ({ ...s, loading: true, error: null }));
      try {
        const results = await Promise.all(
          endpoints.map((ep) =>
            fetch(ep.url).then((r) =>
              r.ok ? r.json() : Promise.reject(`${ep.key}: ${r.status}`)
            )
          )
        );
        if (!cancelled) {
          const data: ApiData = {};
          endpoints.forEach((ep, i) => {
            data[ep.key] = results[i];
          });
          setState({ loading: false, error: null, data });
        }
      } catch (e: any) {
        if (!cancelled) setState({ loading: false, error: e?.toString() || "Unknown error", data: {} });
      }
    }
    fetchAll();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-8 text-black">
      <h1 className="text-2xl font-bold mb-6">Backend API Data Test</h1>
      {state.loading && <div className="text-blue-600">Loading...</div>}
      {state.error && <div className="text-red-600">Error: {state.error}</div>}
      {!state.loading && !state.error && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {Object.entries(state.data).map(([key, value]) => (
            <div key={key} className="bg-white rounded shadow p-4">
              <h2 className="font-semibold text-lg mb-2">{key}</h2>
              <pre className="overflow-x-auto text-xs bg-gray-100 rounded p-2 max-h-96 text-black">
                {JSON.stringify(value, null, 2)}
              </pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
} 