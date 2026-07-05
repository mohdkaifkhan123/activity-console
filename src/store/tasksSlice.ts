import {
  createAsyncThunk,
  createEntityAdapter,
  createSlice,
  EntityState,
  PayloadAction,
} from "@reduxjs/toolkit";
import { Task, PaginatedResponse, TaskStatus, TaskType } from "@/types/task";
import { normalizeTask } from "@/lib/normalize";
import { cacheTasks, getCachedTasks } from "@/lib/taskCache";

export const tasksAdapter = createEntityAdapter<Task>({
  sortComparer: (a, b) => b.updatedAt - a.updatedAt,
});

interface TasksState extends EntityState<Task, string> {
  page: number;
  pageSize: number;
  total: number;
  loading: boolean;
  error: string | null;
  stale: boolean;
  selectedId: string | null;
  filterStatus: TaskStatus | "ALL";
  filterType: string;
  search: string;
  sortField: "updatedAt" | "annotationCount" | "title";
  sortDir: "asc" | "desc";
}

const initialState: TasksState = tasksAdapter.getInitialState({
  page: 1,
  pageSize: 20,
  total: 0,
  loading: false,
  error: null,
  stale: false,
  selectedId: null,
  filterStatus: "ALL" as const,
  filterType: "",
  search: "",
  sortField: "updatedAt" as const,
  sortDir: "desc" as const,
});

function normalizeStatusValue(raw: string | undefined): TaskStatus {
  if (!raw) return TaskStatus.UNKNOWN;
  const lower = raw.trim().toLowerCase().replace(/_/g, "");
  if (lower === "todo") return TaskStatus.TODO;
  if (lower === "inprogress") return TaskStatus.IN_PROGRESS;
  if (lower === "done") return TaskStatus.DONE;
  if (lower === "qa") return TaskStatus.QA;
  if (lower === "blocked") return TaskStatus.BLOCKED;
  return TaskStatus.UNKNOWN;
}

function ensureTask(state: TasksState, id: string): Task {
  const existing = state.entities[id];
  if (existing) return existing;
  const placeholder: Task = {
    id,
    title: `Task ${id}`,
    type: "unknown" as TaskType,
    status: TaskStatus.UNKNOWN,
    assignee: null,
    annotationCount: 0,
    updatedAt: Date.now(),
    meta: {},
  };
  tasksAdapter.addOne(state, placeholder);
  return placeholder;
}

export const fetchTasks = createAsyncThunk(
  "tasks/fetch",
  async ({ page, pageSize }: { page: number; pageSize: number }) => {
    const res = await fetch(
      `http://localhost:4000/api/tasks?page=${page}&pageSize=${pageSize}`
    );
    if (!res.ok) throw new Error("Failed to fetch tasks");
    const data: PaginatedResponse = await res.json();
    return data;
  }
);

export const loadCachedTasks = createAsyncThunk("tasks/loadCached", async () => {
  const tasks = await getCachedTasks();
  return tasks;
});

const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    selectTask(state, action: PayloadAction<string | null>) {
      state.selectedId = action.payload;
    },
    setFilterStatus(state, action: PayloadAction<TaskStatus | "ALL">) {
      state.filterStatus = action.payload;
    },
    setFilterType(state, action: PayloadAction<string>) {
      state.filterType = action.payload;
    },
    setSearch(state, action: PayloadAction<string>) {
      state.search = action.payload;
    },
    setSort(
      state,
      action: PayloadAction<{ field: TasksState["sortField"]; dir: TasksState["sortDir"] }>
    ) {
      state.sortField = action.payload.field;
      state.sortDir = action.payload.dir;
    },
    setPage(state, action: PayloadAction<number>) {
      state.page = action.payload;
    },
    seedTasks(state, action: PayloadAction<Task[]>) {
      tasksAdapter.setAll(state, action.payload);
      state.page = 1;
      state.total = action.payload.length;
      state.loading = false;
      state.error = null;
      state.stale = false;
      state.selectedId = action.payload[0]?.id ?? null;
    },
    taskUpdated(
      state,
      action: PayloadAction<{ id: string; status: string; updatedAt: number }>
    ) {
      const { id, status, updatedAt } = action.payload;
      const task = ensureTask(state, id);
      task.status = normalizeStatusValue(status);
      task.updatedAt = updatedAt;
    },
    taskAssigned(
      state,
      action: PayloadAction<{ id: string; assignee: { id: string; name: string } | null }>
    ) {
      const { id, assignee } = action.payload;
      const task = ensureTask(state, id);
      task.assignee = assignee;
    },
    annotationCreated(state, action: PayloadAction<{ taskId: string }>) {
      const { taskId } = action.payload;
      const task = ensureTask(state, taskId);
      task.annotationCount += 1;
    },
    markStale(state) {
      state.stale = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.stale = false;
        state.page = action.payload.page;
        state.total = action.payload.total;
        const normalized = action.payload.items.map(normalizeTask);
        tasksAdapter.setAll(state, normalized);
        if (!state.selectedId && normalized.length > 0) {
          state.selectedId = normalized[0].id;
        }
        void cacheTasks(normalized);
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Unknown error";
      })
      .addCase(loadCachedTasks.fulfilled, (state, action) => {
        if (action.payload.length > 0 && state.ids.length === 0) {
          tasksAdapter.setAll(state, action.payload);
          state.stale = true;
        }
      });
  },
});

export const {
  selectTask,
  setFilterStatus,
  setFilterType,
  setSearch,
  setSort,
  setPage,
  seedTasks,
  taskUpdated,
  taskAssigned,
  annotationCreated,
  markStale,
} = tasksSlice.actions;

export default tasksSlice.reducer;
