"use client";

type Note = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
};

type NoteCardProps = {
  note: Note;
  onDelete: (id: string) => void;
  onClick: (note: Note) => void;
};

export default function NoteCard({ note, onDelete, onClick }: NoteCardProps) {
  return (
    <div
      className="border border-border rounded-md p-3 bg-card cursor-pointer hover:border-accent transition-colors"
      onClick={() => onClick(note)}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium truncate">
            {note.title || "Untitled Note"}
          </h3>
          <p className="text-xs text-muted mt-1 line-clamp-2">
            {note.content}
          </p>
          <p className="text-xs text-muted mt-2">
            {new Date(note.createdAt).toLocaleDateString()}
          </p>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(note.id);
          }}
          className="text-muted hover:text-danger text-sm p-1"
          title="Delete"
        >
          &times;
        </button>
      </div>
    </div>
  );
}
