"use client";

import { useState } from "react";

type ParsedItem = { title: string; priority: string };
type ParsedDecision = { prompt: string; response: string };
type ParsedResult = {
  actionItems?: ParsedItem[];
  decisions?: ParsedDecision[];
  followUps?: ParsedItem[];
  raw?: string;
};

type MeetingParserProps = {
  onAddTasks: (tasks: { title: string; priority: string }[]) => void;
};

export default function MeetingParser({ onAddTasks }: MeetingParserProps) {
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ParsedResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<number>>(new Set());

  async function handleParse() {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/ai/parse-meeting", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to parse");
      } else {
        setResult(data);
        if (data.actionItems) {
          setSelected(new Set(data.actionItems.map((_: ParsedItem, i: number) => i)));
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }

  function toggleItem(idx: number) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  }

  function handleAddSelected() {
    if (!result?.actionItems) return;
    const tasks = result.actionItems
      .filter((_, i) => selected.has(i))
      .map((item) => ({ title: item.title, priority: item.priority || "medium" }));
    onAddTasks(tasks);
    setResult(null);
    setNotes("");
  }

  return (
    <div className="border border-border rounded-md p-4 bg-card">
      <h3 className="text-sm font-semibold mb-3">Meeting Parser</h3>
      <textarea
        placeholder="Paste meeting notes here..."
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        rows={6}
        className="w-full px-3 py-2 border border-border rounded-md bg-background text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-accent resize-none"
      />
      <button
        onClick={handleParse}
        disabled={loading || !notes.trim()}
        className="px-4 py-2 bg-accent text-white text-sm rounded-md hover:bg-accent-hover transition-colors disabled:opacity-50"
      >
        {loading ? "Parsing..." : "Parse Meeting Notes"}
      </button>

      {error && (
        <div className="mt-3 text-sm text-danger bg-red-50 dark:bg-red-900/20 p-3 rounded-md">
          {error}
        </div>
      )}

      {result?.raw && (
        <div className="mt-3 text-sm markdown bg-background p-3 rounded-md border border-border whitespace-pre-wrap">
          {result.raw}
        </div>
      )}

      {result?.actionItems && result.actionItems.length > 0 && (
        <div className="mt-4">
          <h4 className="text-sm font-medium mb-2">Action Items</h4>
          <div className="space-y-1">
            {result.actionItems.map((item, i) => (
              <label key={i} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={selected.has(i)}
                  onChange={() => toggleItem(i)}
                />
                <span>{item.title}</span>
                <span className="text-xs text-muted">({item.priority})</span>
              </label>
            ))}
          </div>
          <button
            onClick={handleAddSelected}
            disabled={selected.size === 0}
            className="mt-2 px-3 py-1.5 bg-success text-white text-sm rounded-md hover:opacity-90 transition-colors disabled:opacity-50"
          >
            Add {selected.size} to Tasks
          </button>
        </div>
      )}

      {result?.decisions && result.decisions.length > 0 && (
        <div className="mt-4">
          <h4 className="text-sm font-medium mb-2">Decisions</h4>
          <div className="space-y-1">
            {result.decisions.map((d, i) => (
              <div key={i} className="text-sm bg-background p-2 rounded border border-border">
                <strong>{d.prompt}</strong>
                <p className="text-muted text-xs mt-1">{d.response}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {result?.followUps && result.followUps.length > 0 && (
        <div className="mt-4">
          <h4 className="text-sm font-medium mb-2">Follow-ups</h4>
          <ul className="text-sm space-y-1">
            {result.followUps.map((f, i) => (
              <li key={i} className="text-muted">- {f.title}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
