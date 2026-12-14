import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import { useDroppable } from "@dnd-kit/core";
import { useDraggable } from "@dnd-kit/core";

type TaskStatus = "TODO" | "IN_PROGRESS" | "REVIEW" | "DONE";

interface Task {
  id: string;
  name: string;
  description: string;
  priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  assigneeName?: string;
  status: TaskStatus;
}

const COLUMNS: { id: TaskStatus; label: string }[] = [
  { id: "TODO", label: "todo" },
  { id: "IN_PROGRESS", label: "in progress" },
  { id: "REVIEW", label: "review" },
  { id: "DONE", label: "done" },
];

const PRIO_STYLE: Record<string, string> = {
  LOW: "bg-(--color-success-bg) text-(--color-success)",
  MEDIUM: "bg-(--color-primary-light) text-(--color-primary)",
  HIGH: "bg-(--color-warning-bg,theme(colors.amber.100)) text-(--color-warning,theme(colors.amber.700))",
  CRITICAL: "bg-(--color-error-bg) text-(--color-error)",
};

function TaskCard({ task }: { task: Task }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: task.id });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        opacity: isDragging ? 0.4 : 1,
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className="font-mono bg-(--color-bg-card) border border-(--color-border) rounded-lg p-3 cursor-grab active:cursor-grabbing hover:border-(--color-border-accent) transition"
    >
      <p className="text-[13px] font-semibold m-0 mb-1.5 text-(--color-text-main)">
        {task.name}
      </p>
      {task.description && (
        <p className="text-[12px] text-(--color-text-muted) m-0 mb-2 leading-snug">
          {task.description}
        </p>
      )}
      <div className="flex items-center justify-between">
        <span
          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${PRIO_STYLE[task.priority]}`}
        >
          {task.priority.toLowerCase()}
        </span>
        {task.assigneeName && (
          <span className="flex items-center gap-1.5 text-[11px] text-(--color-text-muted)">
            <span className="w-[18px] h-[18px] rounded-full bg-(--color-primary-light) text-(--color-primary) flex items-center justify-center text-[9px] font-semibold">
              {task.assigneeName.slice(0, 2).toUpperCase()}
            </span>
            {task.assigneeName}
          </span>
        )}
      </div>
    </div>
  );
}

function Column({
  id,
  label,
  tasks,
}: {
  id: TaskStatus;
  label: string;
  tasks: Task[];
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
          {tasks.length}
        </span>
      </div>
      {tasks.length === 0 ? (
        <div className="font-mono text-[11px] text-(--color-text-muted) text-center py-4">
          drop here
        </div>
      ) : (
        tasks.map((t) => <TaskCard key={t.id} task={t} />)
      )}
    </div>
  );
}

export default function SprintBoard({
  sprintId,
  initialTasks,
  onStatusChange,
}: {
  sprintId: string;
  initialTasks: Task[];
  onStatusChange: (taskId: string, newStatus: TaskStatus) => void;
}) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  function handleDragStart(e: DragStartEvent) {
    const task = tasks.find((t) => t.id === e.active.id);
    setActiveTask(task ?? null);
  }

  function handleDragEnd(e: DragEndEvent) {
    setActiveTask(null);
    const { active, over } = e;
    if (!over) return;

    const newStatus = over.id as TaskStatus;
    const task = tasks.find((t) => t.id === active.id);
    if (!task || task.status === newStatus) return;

    // optimistic update — revert if backend call fails
    const prevStatus = task.status;
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: newStatus } : t)),
    );

    try {
      onStatusChange(task.id, newStatus);
    } catch {
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, status: prevStatus } : t)),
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
            tasks={tasks.filter((t) => t.status === col.id)}
          />
        ))}
      </div>
      <DragOverlay>
        {activeTask ? <TaskCard task={activeTask} /> : null}
      </DragOverlay>
    </DndContext>
  );
}
