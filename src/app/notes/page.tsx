"use client";

import { useEffect, useState, useCallback } from "react";
import NoteCard from "@/components/NoteCard";
import AIPanel from "@/components/AIPanel";

type Note = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
};

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editing, setEditing] = useState<Note | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");

  const fetchNotes = useCallback(async () => {
    const res = await fetch("/api/notes");
    const data = await res.json();
    setNotes(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content }),
    });
    setTitle("");
    setContent("");
    fetchNotes();
  }

  async function handleDelete(id: string) {
    await fetch(`/api/notes/${id}`, { method: "DELETE" });
    if (editing?.id === id) setEditing(null);
    fetchNotes();
  }

  function handleClick(note: Note) {
    setEditing(note);
    setEditTitle(note.title);
    setEditContent(note.content);
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    await fetch(`/api/notes/${editing.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: editTitle, content: editContent }),
    });
    setEditing(null);
    fetchNotes();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Notes</h1>

      {/* Create Note */}
      <form onSubmit={handleCreate} className="space-y-3">
        <input
          type="text"
          placeholder="Note title (optional)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-3 py-2 border border-border rounded-md bg-card text-sm focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <textarea
          placeholder="Write your note..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={4}
          className="w-full px-3 py-2 border border-border rounded-md bg-card text-sm focus:outline-none focus:ring-2 focus:ring-accent resize-none"
          required
        />
        <button
          type="submit"
          className="px-4 py-2 bg-accent text-white text-sm rounded-md hover:bg-accent-hover transition-colors"
        >
          Save Note
        </button>
      </form>

      {/* Edit modal */}
      {editing && (
        <div className="border-2 border-accent rounded-md p-4 bg-card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold">Editing Note</h3>
            <button onClick={() => setEditing(null)} className="text-sm text-muted hover:text-foreground">
              Cancel
            </button>
          </div>
          <form onSubmit={handleUpdate} className="space-y-3">
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full px-3 py-2 border border-border rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-accent"
              placeholder="Title"
            />
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              rows={6}
              className="w-full px-3 py-2 border border-border rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-accent resize-none"
              required
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2 bg-accent text-white text-sm rounded-md hover:bg-accent-hover transition-colors"
              >
                Update
              </button>
              <AIPanel
                title=""
                endpoint="/api/ai/summarize"
                body={{ content: editContent }}
                resultKey="summary"
              />
            </div>
          </form>
        </div>
      )}

      {/* Notes Grid */}
      {loading ? (
        <p className="text-sm text-muted">Loading...</p>
      ) : notes.length === 0 ? (
        <p className="text-sm text-muted border border-border rounded-md p-4 bg-card">
          No notes yet. Write one above.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {notes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              onDelete={handleDelete}
              onClick={handleClick}
            />
          ))}
        </div>
      )}
    </div>
  );
}
