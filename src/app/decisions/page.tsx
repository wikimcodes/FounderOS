"use client";

import { useState } from "react";

type PersonaResponse = {
  name: string;
  color: string;
  description: string;
  response: string;
};

export default function DecisionRoomPage() {
  const [question, setQuestion] = useState("");
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [personas, setPersonas] = useState<PersonaResponse[] | null>(null);
  const [fetchedUrl, setFetchedUrl] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim()) return;

    setLoading(true);
    setError(null);
    setPersonas(null);

    try {
      const res = await fetch("/api/ai/decision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: question.trim(),
          url: url.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong");
        return;
      }

      setPersonas(data.personas);
      setFetchedUrl(data.fetchedUrl || null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }

  function getInitials(name: string): string {
    return name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold">Decision Room</h1>
        <p className="text-sm text-muted mt-1">
          Get multi-perspective analysis from AI personas. Add a website URL for
          specific feedback.
        </p>
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-xs font-medium text-muted mb-1">
            Your question
          </label>
          <textarea
            placeholder="e.g. How do I prioritise getting traction? Should I pivot my landing page?"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-border rounded-md bg-card text-sm focus:outline-none focus:ring-2 focus:ring-accent resize-none"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-muted mb-1">
            Website URL (optional)
          </label>
          <input
            type="url"
            placeholder="https://yoursite.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full px-3 py-2 border border-border rounded-md bg-card text-sm focus:outline-none focus:ring-2 focus:ring-accent"
          />
          {url.trim() && (
            <p className="text-xs text-accent mt-1">
              Website content will be fetched and analyzed by all personas
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="px-5 py-2.5 bg-accent text-white text-sm font-medium rounded-md hover:bg-accent-hover transition-colors disabled:opacity-50"
        >
          {loading ? "Analyzing..." : "Run Decision Room"}
        </button>
      </form>

      {/* Error */}
      {error && (
        <div className="text-sm text-danger bg-red-50 dark:bg-red-900/20 p-3 rounded-md border border-red-200 dark:border-red-800">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="space-y-3">
          <p className="text-sm text-muted">
            Running decision room — each persona is analyzing your question
            {url.trim() ? " and website" : ""}...
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {["PRODUCT LEAD", "ENGINEER", "GTM", "SKEPTIC", "MODERATOR"].map(
              (name) => (
                <div
                  key={name}
                  className="border border-border rounded-md p-4 bg-card animate-pulse"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700" />
                    <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded" />
                  </div>
                  <div className="space-y-2">
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-full" />
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-4/5" />
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/5" />
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* Results */}
      {personas && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Persona Responses</h2>
            {fetchedUrl && (
              <span className="text-xs text-accent">
                Analyzed: {fetchedUrl}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {personas.map((persona) => (
              <div
                key={persona.name}
                className="border border-border rounded-md p-4 bg-card"
              >
                <div className="flex items-center gap-2 mb-3">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                    style={{ backgroundColor: persona.color }}
                  >
                    {getInitials(persona.name)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{persona.name}</p>
                    <p className="text-xs text-muted">{persona.description}</p>
                  </div>
                </div>
                <div className="text-sm whitespace-pre-wrap leading-relaxed">
                  {persona.response}
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => {
              setPersonas(null);
              setFetchedUrl(null);
            }}
            className="text-sm text-muted hover:text-foreground"
          >
            Clear results
          </button>
        </div>
      )}
    </div>
  );
}
