"use client";

import { useEffect, useState, useCallback } from "react";

type Decision = {
  id: string;
  prompt: string;
  response: string;
  createdAt: string;
};

export default function DecisionsPage() {
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [loading, setLoading] = useState(true);
  const [prompt, setPrompt] = useState("");
  const [generating, setGenerating] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchDecisions = useCallback(async () => {
    const res = await fetch("/api/decisions");
    const data = await res.json();
    setDecisions(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchDecisions();
  }, [fetchDecisions]);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;
    setGenerating(true);
    setError(null);
    setPreview(null);

    try {
      const res = await fetch("/api/ai/decision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to generate");
      } else {
        setPreview(data.response);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setGenerating(false);
    }
  }

  async function handleSave() {
    if (!preview) return;
    await fetch("/api/decisions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, response: preview }),
    });
    setPrompt("");
    setPreview(null);
    fetchDecisions();
  }

  async function handleDelete(id: string) {
    await fetch(`/api/decisions/${id}`, { method: "DELETE" });
    fetchDecisions();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Decision Log</h1>

      {/* Decision Input */}
      <form onSubmit={handleGenerate} className="space-y-3">
        <textarea
          placeholder="What decision do you need help with? (e.g., 'Should I prioritize feature X or Y?')"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-border rounded-md bg-card text-sm focus:outline-none focus:ring-2 focus:ring-accent resize-none"
          required
        />
        {prompt.match(/https?:\/\/[^\s]+/i) && (
          <p className="text-xs text-accent">
            Link detected — content will be fetched and analyzed
          </p>
        )}
        <button
          type="submit"
          disabled={generating || !prompt.trim()}
          className="px-4 py-2 bg-accent text-white text-sm rounded-md hover:bg-accent-hover transition-colors disabled:opacity-50"
        >
          {generating ? "Fetching content & analyzing..." : "Get AI Analysis"}
        </button>
      </form>

      {error && (
        <div className="text-sm text-danger bg-red-50 dark:bg-red-900/20 p-3 rounded-md">
          {error}
        </div>
      )}

      {/* Preview */}
      {preview && (
        <div className="border-2 border-accent rounded-md p-4 bg-card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold">AI Analysis</h3>
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                className="px-3 py-1.5 bg-success text-white text-sm rounded-md hover:opacity-90 transition-colors"
              >
                Save to Log
              </button>
              <button
                onClick={() => setPreview(null)}
                className="px-3 py-1.5 text-sm text-muted hover:text-foreground border border-border rounded-md"
              >
                Discard
              </button>
            </div>
          </div>
          <div className="text-sm markdown whitespace-pre-wrap">{preview}</div>
        </div>
      )}

      {/* Decision Log */}
      <section>
        <h2 className="text-sm font-semibold mb-3">
          Previous Decisions ({decisions.length})
        </h2>
        {loading ? (
          <p className="text-sm text-muted">Loading...</p>
        ) : decisions.length === 0 ? (
          <p className="text-sm text-muted border border-border rounded-md p-4 bg-card">
            No decisions logged yet. Ask a question above.
          </p>
        ) : (
          <div className="space-y-3">
            {decisions.map((d) => (
              <div key={d.id} className="border border-border rounded-md p-4 bg-card">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <h3 className="text-sm font-medium">{d.prompt}</h3>
                    <p className="text-xs text-muted mt-1">
                      {new Date(d.createdAt).toLocaleDateString()}
                    </p>
                    <div className="text-sm markdown mt-3 whitespace-pre-wrap">
                      {d.response}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(d.id)}
                    className="text-muted hover:text-danger text-sm p-1"
                    title="Delete"
                  >
                    &times;
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
