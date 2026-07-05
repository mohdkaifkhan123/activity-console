export enum TaskStatus {
  TODO = "TODO",
  IN_PROGRESS = "IN_PROGRESS",
  DONE = "DONE",
  QA = "QA",
  BLOCKED = "BLOCKED",
  UNKNOWN = "UNKNOWN",
}

export type TaskType = "image" | "audio" | "text" | "unknown";

export interface Assignee {
  id: string;
  name: string;
}

export interface Task {
  id: string;
  title: string;
  type: TaskType;
  status: TaskStatus;
  assignee: Assignee | null;
  annotationCount: number;
  updatedAt: number; // always epoch ms
  meta: Record<string, unknown>;
}

/** Raw shape from the API - messy data */
export interface RawTask {
  id: string;
  title: string;
  type: string;
  status: string;
  assignee: { id: string; name: string } | null;
  annotationCount: number | string;
  updatedAt: number | string;
  meta?: Record<string, unknown>;
}

export interface PaginatedResponse {
  page: number;
  pageSize: number;
  total: number;
  items: RawTask[];
}
