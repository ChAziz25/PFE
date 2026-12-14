import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  useDraggable,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core";

type SprintStatus = "PLANNING" | "ACTIVE" | "COMPLETED" | "CANCELLED";

interface Sprint {
  id: string;
  name: string;
  goal: string;
  startDate?: string;
  endDate: string;
  status: SprintStatus;
  tasks?: any[];
}

const COLUMNS: { id: SprintStatus; label: string }[] = [
  { id: "PLANNING", label: "planning" },
  { id: "ACTIVE", label: "active" },
  { id: "COMPLETED", label: "completed" },
  { id: "CANCELLED", label: "cancelled" },
];

const STATUS_STYLE: Record<SprintStatus, string> = {
  PLANNING: "bg-(--color-bg-card) text-(--color-text-muted)",
  ACTIVE: "bg-(--color-primary-light) text-(--color-primary)",
  COMPLETED: "bg-(--color-success-bg) text-(--color-success)",
  CANCELLED: "bg-(--color-error-bg) text-(--color-error)",
};
function formatDate(iso?: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
function SprintCard({
  sprint,
  onOpenBoard,
}: {
  sprint: Sprint;
  onOpenBoard: (s: Sprint) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: sprint.id });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        opacity: isDragging ? 0.4 : 1,
      }
    : undefined;

  const taskCount = sprint.tasks?.length ?? 0;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="font-mono bg-(--color-bg-card) border border-(--color-border) rounded-lg p-3 hover:border-(--color-border-accent) transition"
    >
      <div
        {...listeners}
        {...attributes}
        className="cursor-grab active:cursor-grabbing"
      >
        <p className="text-[13px] font-semibold m-0 mb-1 text-(--color-text-main)">
          {sprint.name}
        </p>
        {sprint.goal && (
          <p className="text-[12px] text-(--color-text-muted) m-0 mb-2 leading-snug">
            {sprint.goal}
          </p>
        )}
        <div className="flex gap-4 text-[10px] text-(--color-text-muted) mb-2">
          <span>start: {formatDate(sprint.startDate) ?? "—"}</span>
          <span>end: {formatDate(sprint.endDate)}</span>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-(--color-text-muted)">
          {taskCount} task{taskCount === 1 ? "" : "s"}
        </span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onOpenBoard(sprint);
          }}
          className="font-mono text-[10px] font-semibold px-2 py-1 rounded-md bg-(--color-primary-light) text-(--color-primary) hover:bg-(--color-primary-glow) transition"
        >
          open board →
        </button>
      </div>
    </div>
  );
}

function Column({
  id,
  label,
  sprints,
  onOpenBoard,
}: {
  id: SprintStatus;
  label: string;
  sprints: Sprint[];
  onOpenBoard: (s: Sprint) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col gap-2 rounded-2xl p-2.5 min-h-[360px] transition ${
        isOver ? "bg-(--color-primary-light)" : "bg-(--color-bg-muted)"
      }`}
    >
      <div className="flex items-center justify-between px-1 pb-1">
        <span className="font-mono text-[11px] uppercase tracking-widest text-(--color-text-muted)">
          {label}
        </span>
        <span className="font-mono text-[10px] text-(--color-text-muted) bg-(--color-bg-card) rounded-full px-2 py-0.5">
          {sprints.length}
        </span>
      </div>
      {sprints.length === 0 ? (
        <div className="font-mono text-[11px] text-(--color-text-muted) text-center py-4">
          drop here
        </div>
      ) : (
        sprints.map((s) => (
          <SprintCard key={s.id} sprint={s} onOpenBoard={onOpenBoard} />
        ))
      )}
    </div>
  );
}

export default function SprintsBoard({
  initialSprints,
  onStatusChange,
  onOpenBoard,
}: {
  initialSprints: Sprint[];
  onStatusChange: (sprintId: string, newStatus: SprintStatus) => void;
  onOpenBoard: (sprint: Sprint) => void;
}) {
  const [sprints, setSprints] = useState<Sprint[]>(initialSprints);
  const [activeSprint, setActiveSprint] = useState<Sprint | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  function handleDragStart(e: DragStartEvent) {
    const sprint = sprints.find((s) => s.id === e.active.id);
    setActiveSprint(sprint ?? null);
  }

  function handleDragEnd(e: DragEndEvent) {
    setActiveSprint(null);
    const { active, over } = e;
    if (!over) return;

    const newStatus = over.id as SprintStatus;
    const sprint = sprints.find((s) => s.id === active.id);
    if (!sprint || sprint.status === newStatus) return;

    const prevStatus = sprint.status;
    setSprints((prev) =>
      prev.map((s) => (s.id === sprint.id ? { ...s, status: newStatus } : s)),
    );

    try {
      onStatusChange(sprint.id, newStatus);
    } catch {
      setSprints((prev) =>
        prev.map((s) =>
          s.id === sprint.id ? { ...s, status: prevStatus } : s,
        ),
      );
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="grid grid-cols-4 gap-3">
        {COLUMNS.map((col) => (
          <Column
            key={col.id}
            id={col.id}
            label={col.label}
            sprints={sprints.filter((s) => s.status === col.id)}
            onOpenBoard={onOpenBoard}
          />
        ))}
      </div>
      <DragOverlay>
        {activeSprint ? (
          <SprintCard sprint={activeSprint} onOpenBoard={onOpenBoard} />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
