"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import TaskItem from "@/components/TaskItem";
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

type Note = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
};

type Decision = {
  id: string;
  prompt: string;
  response: string;
  createdAt: string;
};

export default function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [tasksRes, notesRes, decisionsRes] = await Promise.all([
        fetch("/api/tasks"),
        fetch("/api/notes"),
        fetch("/api/decisions"),
      ]);
      const [tasksData, notesData, decisionsData] = await Promise.all([
        tasksRes.json(),
        notesRes.json(),
        decisionsRes.json(),
      ]);
      setTasks(tasksData);
      setNotes(notesData);
      setDecisions(decisionsData);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  async function handleStatusChange(id: string, status: string) {
    await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    fetchData();
  }

  async function handleDeleteTask(id: string) {
    await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    fetchData();
  }

  if (loading) {
    return <div className="text-sm text-muted">Loading...</div>;
  }

  const activeTasks = tasks.filter((t) => t.status !== "done");
  const highPriority = activeTasks.filter((t) => t.priority === "high");
  const inProgress = activeTasks.filter((t) => t.status === "in_progress");
  const today = new Date().toISOString().split("T")[0];
  const dueSoon = activeTasks.filter(
    (t) => t.deadline && t.deadline <= today
  );
  const recentNotes = notes.slice(0, 3);
  const recentDecisions = decisions.slice(0, 3);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Command Center</h1>
        <p className="text-sm text-muted">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="border border-border rounded-md p-3 bg-card">
          <p className="text-2xl font-bold">{activeTasks.length}</p>
          <p className="text-xs text-muted">Active Tasks</p>
        </div>
        <div className="border border-border rounded-md p-3 bg-card">
          <p className="text-2xl font-bold text-red-500">{highPriority.length}</p>
          <p className="text-xs text-muted">High Priority</p>
        </div>
        <div className="border border-border rounded-md p-3 bg-card">
          <p className="text-2xl font-bold text-blue-500">{inProgress.length}</p>
          <p className="text-xs text-muted">In Progress</p>
        </div>
        <div className="border border-border rounded-md p-3 bg-card">
          <p className="text-2xl font-bold text-amber-500">{dueSoon.length}</p>
          <p className="text-xs text-muted">Due/Overdue</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left column */}
        <div className="space-y-6">
          {/* High Priority Tasks */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold">Top Priorities</h2>
              <Link href="/tasks" className="text-xs text-accent hover:underline">
                View all
              </Link>
            </div>
            {highPriority.length === 0 ? (
              <p className="text-xs text-muted border border-border rounded-md p-3 bg-card">
                No high priority tasks. Add some from the Tasks page.
              </p>
            ) : (
              <div className="space-y-2">
                {highPriority.slice(0, 5).map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onStatusChange={handleStatusChange}
                    onDelete={handleDeleteTask}
                  />
                ))}
              </div>
            )}
          </section>

          {/* In Progress */}
          <section>
            <h2 className="text-sm font-semibold mb-3">In Progress</h2>
            {inProgress.length === 0 ? (
              <p className="text-xs text-muted border border-border rounded-md p-3 bg-card">
                No tasks in progress.
              </p>
            ) : (
              <div className="space-y-2">
                {inProgress.slice(0, 5).map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onStatusChange={handleStatusChange}
                    onDelete={handleDeleteTask}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Due Soon */}
          {dueSoon.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold mb-3">Due / Overdue</h2>
              <div className="space-y-2">
                {dueSoon.slice(0, 5).map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onStatusChange={handleStatusChange}
                    onDelete={handleDeleteTask}
                  />
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* AI Daily Plan */}
          <AIPanel
            title="Daily Plan (AI)"
            endpoint="/api/ai/daily-plan"
            resultKey="plan"
          />

          {/* Recent Notes */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold">Recent Notes</h2>
              <Link href="/notes" className="text-xs text-accent hover:underline">
                View all
              </Link>
            </div>
            {recentNotes.length === 0 ? (
              <p className="text-xs text-muted border border-border rounded-md p-3 bg-card">
                No notes yet.
              </p>
            ) : (
              <div className="space-y-2">
                {recentNotes.map((note) => (
                  <div key={note.id} className="border border-border rounded-md p-3 bg-card">
                    <h3 className="text-sm font-medium">{note.title || "Untitled"}</h3>
                    <p className="text-xs text-muted mt-1 line-clamp-2">{note.content}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recent Decisions */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold">Recent Decisions</h2>
              <Link href="/decisions" className="text-xs text-accent hover:underline">
                View all
              </Link>
            </div>
            {recentDecisions.length === 0 ? (
              <p className="text-xs text-muted border border-border rounded-md p-3 bg-card">
                No decisions logged yet.
              </p>
            ) : (
              <div className="space-y-2">
                {recentDecisions.map((d) => (
                  <div key={d.id} className="border border-border rounded-md p-3 bg-card">
                    <h3 className="text-sm font-medium">{d.prompt}</h3>
                    <p className="text-xs text-muted mt-1 line-clamp-2">{d.response}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
