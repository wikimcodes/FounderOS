"use client";

const priorityColors: Record<string, string> = {
  high: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  medium: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  low: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
};

const statusLabels: Record<string, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  done: "Done",
};

type Task = {
  id: string;
  title: string;
  description: string;
  priority: string;
  status: string;
  project: string;
  deadline: string | null;
};

type TaskItemProps = {
  task: Task;
  onStatusChange: (id: string, status: string) => void;
  onDelete: (id: string) => void;
};

export default function TaskItem({ task, onStatusChange, onDelete }: TaskItemProps) {
  const nextStatus: Record<string, string> = {
    todo: "in_progress",
    in_progress: "done",
    done: "todo",
  };

  return (
    <div className={`border border-border rounded-md p-3 bg-card ${task.status === "done" ? "opacity-60" : ""}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className={`text-sm font-medium ${task.status === "done" ? "line-through" : ""}`}>
              {task.title}
            </h3>
            <span className={`text-xs px-1.5 py-0.5 rounded ${priorityColors[task.priority] || ""}`}>
              {task.priority}
            </span>
            {task.project && (
              <span className="text-xs px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                {task.project}
              </span>
            )}
          </div>
          {task.description && (
            <p className="text-xs text-muted mt-1">{task.description}</p>
          )}
          <div className="flex items-center gap-3 mt-2">
            <button
              onClick={() => onStatusChange(task.id, nextStatus[task.status] || "todo")}
              className="text-xs text-accent hover:underline"
            >
              {statusLabels[task.status] || task.status}
            </button>
            {task.deadline && (
              <span className="text-xs text-muted">Due: {task.deadline}</span>
            )}
          </div>
        </div>
        <button
          onClick={() => onDelete(task.id)}
          className="text-muted hover:text-danger text-sm p-1"
          title="Delete"
        >
          &times;
        </button>
      </div>
    </div>
  );
}
