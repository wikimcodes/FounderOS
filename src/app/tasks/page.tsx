"use client";

import { useEffect, useState, useCallback } from "react";
import TaskForm from "@/components/TaskForm";
import TaskItem from "@/components/TaskItem";
import MeetingParser from "@/components/MeetingParser";
import AIPanel from "@/components/AIPanel";

type Task = {
  id: string;
  title: string;
  description: string;
  priority: string;
  status: string;
  project: string;
  deadline: string | null;
  createdAt: string;
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const [showMeetingParser, setShowMeetingParser] = useState(false);

  const fetchTasks = useCallback(async () => {
    const res = await fetch("/api/tasks");
    const data = await res.json();
    setTasks(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  async function handleCreate(task: {
    title: string;
    description: string;
    priority: string;
    project: string;
    deadline: string;
  }) {
    await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(task),
    });
    fetchTasks();
  }

  async function handleStatusChange(id: string, status: string) {
    await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    fetchTasks();
  }

  async function handleDelete(id: string) {
    await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    fetchTasks();
  }

  async function handleAddFromMeeting(items: { title: string; priority: string }[]) {
    for (const item of items) {
      await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });
    }
    fetchTasks();
    setShowMeetingParser(false);
  }

  const filtered = filter === "all"
    ? tasks
    : tasks.filter((t) => t.status === filter);

  const counts = {
    all: tasks.length,
    todo: tasks.filter((t) => t.status === "todo").length,
    in_progress: tasks.filter((t) => t.status === "in_progress").length,
    done: tasks.filter((t) => t.status === "done").length,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Tasks</h1>
        <button
          onClick={() => setShowMeetingParser(!showMeetingParser)}
          className="text-sm text-accent hover:underline"
        >
          {showMeetingParser ? "Hide" : "Parse Meeting Notes"}
        </button>
      </div>

      <TaskForm onSubmit={handleCreate} />

      {showMeetingParser && <MeetingParser onAddTasks={handleAddFromMeeting} />}

      {/* Filters */}
      <div className="flex gap-2">
        {(["all", "todo", "in_progress", "done"] as const).map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-3 py-1.5 text-xs rounded-md border transition-colors ${
              filter === status
                ? "bg-accent text-white border-accent"
                : "border-border hover:border-accent text-muted"
            }`}
          >
            {status === "all" ? "All" : status === "in_progress" ? "In Progress" : status === "todo" ? "To Do" : "Done"}{" "}
            ({counts[status]})
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-muted">Loading...</p>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-muted border border-border rounded-md p-4 bg-card">
          No tasks found. Create one above.
        </p>
      ) : (
        <div className="space-y-2">
          {filtered.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onStatusChange={handleStatusChange}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* AI Suggestions */}
      <AIPanel
        title="AI Task Suggestions"
        endpoint="/api/ai/suggest-tasks"
        resultKey="suggestions"
      />
    </div>
  );
}
