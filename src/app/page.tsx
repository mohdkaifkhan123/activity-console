"use client";

import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTaskFeed } from "@/hooks/useTaskFeed";
import { useStreamedSummary } from "@/hooks/useStreamedSummary";
import { loadCachedTasks, fetchTasks, selectTask, setFilterStatus, setFilterType, setPage, setSearch, setSort } from "@/store/tasksSlice";
import { selectAllTasks, selectFilteredTasks, selectLoading, selectError, selectSelectedId, selectPagination, selectStale } from "@/store/selectors";
import type { AppDispatch, RootState } from "@/store/store";
import { TaskStatus } from "@/types/task";
import type { TaskType } from "@/types/task";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";

const TASK_TYPES: Array<TaskType | ""> = ["", "image", "audio", "text", "unknown"];
const STATUSES: Array<TaskStatus | "ALL"> = ["ALL", TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.DONE, TaskStatus.QA, TaskStatus.BLOCKED, TaskStatus.UNKNOWN];

export default function Page() {
  const dispatch = useDispatch<AppDispatch>();
  const tasks = useSelector(selectFilteredTasks);
  const allTasks = useSelector(selectAllTasks);
  const loading = useSelector(selectLoading);
  const error = useSelector(selectError);
  const stale = useSelector(selectStale);
  const selectedId = useSelector(selectSelectedId);
  const pagination = useSelector(selectPagination);
  const filterStatus = useSelector((state: RootState) => state.tasks.filterStatus);
  const filterType = useSelector((state: RootState) => state.tasks.filterType);
  const search = useSelector((state: RootState) => state.tasks.search);
  const sortField = useSelector((state: RootState) => state.tasks.sortField);
  const sortDir = useSelector((state: RootState) => state.tasks.sortDir);
  const [page, setLocalPage] = useState(1);

  useTaskFeed();

  useEffect(() => {
    void dispatch(loadCachedTasks());
    void dispatch(fetchTasks({ page: 1, pageSize: 20 }));
  }, [dispatch]);

  const selectedTask = useMemo(() => allTasks.find((task) => task.id === selectedId) ?? null, [allTasks, selectedId]);
  const summary = useStreamedSummary(selectedTask?.id ?? null);

  const handlePageChange = (nextPage: number) => {
    setLocalPage(nextPage);
    dispatch(setPage(nextPage));
    void dispatch(fetchTasks({ page: nextPage, pageSize: pagination.pageSize }));
  };

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-slate-100">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Activity console</p>
            <h1 className="text-3xl font-semibold">Annotator task feed</h1>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-4 py-3 text-sm text-slate-300">
            {stale ? "Showing cached data • refreshing" : "Live view"}
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 shadow-2xl shadow-black/20">
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <input
                aria-label="Search tasks"
                className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                placeholder="Search task or assignee"
                value={search}
                onChange={(event) => dispatch(setSearch(event.target.value))}
              />
              <select
                aria-label="Filter by status"
                className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                value={filterStatus}
                onChange={(event) => dispatch(setFilterStatus(event.target.value as TaskStatus | "ALL"))}
              >
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status === "ALL" ? "All statuses" : status}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter by type"
                className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                value={filterType}
                onChange={(event) => dispatch(setFilterType(event.target.value))}
              >
                {TASK_TYPES.map((type) => (
                  <option key={type || "all"} value={type}>
                    {type ? type : "All types"}
                  </option>
                ))}
              </select>
              <select
                aria-label="Sort field"
                className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                value={sortField}
                onChange={(event) => dispatch(setSort({ field: event.target.value as "updatedAt" | "annotationCount" | "title", dir: sortDir }))}
              >
                <option value="updatedAt">Updated</option>
                <option value="annotationCount">Annotations</option>
                <option value="title">Title</option>
              </select>
              <button
                className="rounded border border-slate-700 px-3 py-2 text-sm"
                onClick={() => dispatch(setSort({ field: sortField, dir: sortDir === "asc" ? "desc" : "asc" }))}
              >
                {sortDir === "asc" ? "Asc" : "Desc"}
              </button>
            </div>

            {loading && <div className="mb-3 text-sm text-slate-400">Loading tasks…</div>}
            {error && <div className="mb-3 rounded border border-rose-800 bg-rose-950/50 p-3 text-sm text-rose-200">{error}</div>}
            {!loading && tasks.length === 0 && <div className="rounded border border-dashed border-slate-700 p-4 text-sm text-slate-400">No tasks match the current filters.</div>}

            <div className="overflow-hidden rounded-lg border border-slate-800">
              <table className="min-w-full divide-y divide-slate-800 text-sm">
                <thead className="bg-slate-950/70">
                  <tr>
                    <th className="px-3 py-2 text-left">Task</th>
                    <th className="px-3 py-2 text-left">Type</th>
                    <th className="px-3 py-2 text-left">Status</th>
                    <th className="px-3 py-2 text-left">Assignee</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 bg-slate-900">
                  {tasks.map((task) => (
                    <tr
                      key={task.id}
                      className={`cursor-pointer ${selectedTask?.id === task.id ? "bg-slate-800" : "hover:bg-slate-800/60"}`}
                      onClick={() => dispatch(selectTask(task.id))}
                    >
                      <td className="px-3 py-3">
                        <div className="font-medium">{task.title}</div>
                        <div className="text-xs text-slate-400">{task.annotationCount} annotations</div>
                      </td>
                      <td className="px-3 py-3">{task.type}</td>
                      <td className="px-3 py-3">{task.status}</td>
                      <td className="px-3 py-3">{task.assignee?.name ?? "Unassigned"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex items-center justify-between text-sm text-slate-400">
              <span>Page {pagination.page} of {Math.max(1, Math.ceil(pagination.total / pagination.pageSize))}</span>
              <div className="flex gap-2">
                <button className="rounded border border-slate-700 px-3 py-1" onClick={() => handlePageChange(Math.max(1, page - 1))}>Prev</button>
                <button className="rounded border border-slate-700 px-3 py-1" onClick={() => handlePageChange(page + 1)}>Next</button>
              </div>
            </div>
          </div>

          <aside className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 shadow-2xl shadow-black/20">
            {selectedTask ? (
              <>
                <div className="mb-4">
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Selected task</p>
                  <h2 className="text-xl font-semibold">{selectedTask.title}</h2>
                  <p className="mt-2 text-sm text-slate-400">{selectedTask.type} • {selectedTask.status}</p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-sm text-slate-300">
                  <p><strong>Assignee:</strong> {selectedTask.assignee?.name ?? "Unassigned"}</p>
                  <p><strong>Updated:</strong> {new Date(selectedTask.updatedAt).toLocaleString()}</p>
                  <p><strong>Annotations:</strong> {selectedTask.annotationCount}</p>
                </div>
                <div className="mt-4 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-sm font-semibold">AI summary</h3>
                    {summary.loading && <span className="text-xs text-slate-400">Streaming…</span>}
                  </div>
                  {summary.error && <div className="mb-2 text-sm text-rose-200">{summary.error}</div>}
                  <div className="prose prose-invert max-w-none text-sm text-slate-300">
                    <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSanitize]}>{summary.content}</ReactMarkdown>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-sm text-slate-400">Select a task to view its summary.</div>
            )}
          </aside>
        </section>
      </div>
    </main>
  );
}
