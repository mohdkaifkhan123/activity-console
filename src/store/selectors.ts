import { createSelector } from "@reduxjs/toolkit";
import { RootState } from "./store";
import { tasksAdapter } from "./tasksSlice";

const selectors = tasksAdapter.getSelectors((state: RootState) => state.tasks);

export const selectAllTasks = selectors.selectAll;
export const selectTaskById = selectors.selectById;

export const selectFilteredTasks = createSelector(
  [
    selectAllTasks,
    (s: RootState) => s.tasks.filterStatus,
    (s: RootState) => s.tasks.filterType,
    (s: RootState) => s.tasks.search,
    (s: RootState) => s.tasks.sortField,
    (s: RootState) => s.tasks.sortDir,
  ],
  (tasks, filterStatus, filterType, search, sortField, sortDir) => {
    let result = tasks;

    if (filterStatus !== "ALL") {
      result = result.filter((task) => task.status === filterStatus);
    }
    if (filterType) {
      result = result.filter((task) => task.type === filterType);
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((task) => {
        const haystack = `${task.title} ${task.assignee?.name ?? ""}`.toLowerCase();
        return haystack.includes(q);
      });
    }

    return [...result].sort((a, b) => {
      let cmp = 0;
      if (sortField === "updatedAt") cmp = a.updatedAt - b.updatedAt;
      else if (sortField === "annotationCount") cmp = a.annotationCount - b.annotationCount;
      else cmp = a.title.localeCompare(b.title);
      return sortDir === "asc" ? cmp : -cmp;
    });
  }
);

export const selectPagination = (state: RootState) => ({
  page: state.tasks.page,
  pageSize: state.tasks.pageSize,
  total: state.tasks.total,
});

export const selectLoading = (state: RootState) => state.tasks.loading;
export const selectError = (state: RootState) => state.tasks.error;
export const selectStale = (state: RootState) => state.tasks.stale;
export const selectSelectedId = (state: RootState) => state.tasks.selectedId;
