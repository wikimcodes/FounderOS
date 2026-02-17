"use client";

import { useState } from "react";

type AIPanelProps = {
  title: string;
  endpoint: string;
  body?: Record<string, unknown>;
  inputField?: { key: string; placeholder: string; multiline?: boolean };
  resultKey: string;
};

export default function AIPanel({ title, endpoint, body, inputField, resultKey }: AIPanelProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [input, setInput] = useState("");

  async function handleGenerate() {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const reqBody = inputField
        ? { ...body, [inputField.key]: input }
        : body || {};
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reqBody),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "AI request failed");
      } else {
        setResult(data[resultKey] || JSON.stringify(data, null, 2));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="border border-border rounded-md p-4 bg-card">
      <h3 className="text-sm font-semibold mb-3">{title}</h3>
      {inputField && (
        inputField.multiline ? (
          <textarea
            placeholder={inputField.placeholder}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={4}
            className="w-full px-3 py-2 border border-border rounded-md bg-background text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-accent resize-none"
          />
        ) : (
          <input
            type="text"
            placeholder={inputField.placeholder}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full px-3 py-2 border border-border rounded-md bg-background text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-accent"
          />
        )
      )}
      <button
        onClick={handleGenerate}
        disabled={loading || (!!inputField && !input.trim())}
        className="px-4 py-2 bg-accent text-white text-sm rounded-md hover:bg-accent-hover transition-colors disabled:opacity-50"
      >
        {loading ? "Generating..." : "Generate"}
      </button>
      {error && (
        <div className="mt-3 text-sm text-danger bg-red-50 dark:bg-red-900/20 p-3 rounded-md">
          {error}
        </div>
      )}
      {result && (
        <div className="mt-3 text-sm markdown bg-background p-3 rounded-md border border-border whitespace-pre-wrap">
          {result}
        </div>
      )}
    </div>
  );
}
