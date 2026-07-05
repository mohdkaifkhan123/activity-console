import { RawTask, Task, TaskStatus, TaskType } from "@/types/task";

const KNOWN_TYPES = new Set<string>(["image", "audio", "text"]);

function normalizeType(raw: unknown): TaskType {
  if (typeof raw !== "string") return "unknown";
  const lower = raw.trim().toLowerCase();
  if (KNOWN_TYPES.has(lower)) return lower as TaskType;
  return "unknown";
}

function normalizeStatus(raw: unknown): TaskStatus {
  if (typeof raw !== "string") return TaskStatus.UNKNOWN;
  const lower = raw.trim().toLowerCase().replace(/_/g, "");
  if (lower === "todo") return TaskStatus.TODO;
  if (lower === "inprogress") return TaskStatus.IN_PROGRESS;
  if (lower === "done") return TaskStatus.DONE;
  if (lower === "qa") return TaskStatus.QA;
  if (lower === "blocked") return TaskStatus.BLOCKED;
  return TaskStatus.UNKNOWN;
}

function normalizeTimestamp(raw: number | string | undefined): number {
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  if (typeof raw === "string") {
    const parsed = Date.parse(raw);
    return Number.isNaN(parsed) ? Date.now() : parsed;
  }
  return Date.now();
}

export function normalizeTask(raw: RawTask): Task {
  const id = typeof raw.id === "string" && raw.id.trim() ? raw.id : `task-${Date.now()}`;
  const title = typeof raw.title === "string" && raw.title.trim() ? raw.title : `Untitled ${id}`;

  return {
    id,
    title,
    type: normalizeType(raw.type),
    status: normalizeStatus(raw.status),
    assignee: raw.assignee && typeof raw.assignee === "object" ? raw.assignee : null,
    annotationCount:
      typeof raw.annotationCount === "string"
        ? Number.parseInt(raw.annotationCount, 10) || 0
        : typeof raw.annotationCount === "number"
          ? raw.annotationCount
          : 0,
    updatedAt: normalizeTimestamp(raw.updatedAt as number | string | undefined),
    meta: raw.meta && typeof raw.meta === "object" ? (raw.meta as Record<string, unknown>) : {},
  };
}
