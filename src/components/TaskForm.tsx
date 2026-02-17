"use client";

import { useState } from "react";

type TaskFormProps = {
  onSubmit: (task: {
    title: string;
    description: string;
    priority: string;
    project: string;
    deadline: string;
  }) => void;
  initial?: {
    title: string;
    description: string;
    priority: string;
    project: string;
    deadline: string;
  };
  submitLabel?: string;
};

export default function TaskForm({ onSubmit, initial, submitLabel = "Add Task" }: TaskFormProps) {
  const [title, setTitle] = useState(initial?.title || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [priority, setPriority] = useState(initial?.priority || "medium");
  const [project, setProject] = useState(initial?.project || "");
  const [deadline, setDeadline] = useState(initial?.deadline || "");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({ title: title.trim(), description, priority, project, deadline });
    if (!initial) {
      setTitle("");
      setDescription("");
      setPriority("medium");
      setProject("");
      setDeadline("");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <input
        type="text"
        placeholder="Task title..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full px-3 py-2 border border-border rounded-md bg-card text-sm focus:outline-none focus:ring-2 focus:ring-accent"
        required
      />
      <textarea
        placeholder="Description (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={2}
        className="w-full px-3 py-2 border border-border rounded-md bg-card text-sm focus:outline-none focus:ring-2 focus:ring-accent resize-none"
      />
      <div className="flex gap-3 flex-wrap">
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="px-3 py-2 border border-border rounded-md bg-card text-sm focus:outline-none focus:ring-2 focus:ring-accent"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <input
          type="text"
          placeholder="Project tag"
          value={project}
          onChange={(e) => setProject(e.target.value)}
          className="px-3 py-2 border border-border rounded-md bg-card text-sm focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <input
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          className="px-3 py-2 border border-border rounded-md bg-card text-sm focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-accent text-white text-sm rounded-md hover:bg-accent-hover transition-colors"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
