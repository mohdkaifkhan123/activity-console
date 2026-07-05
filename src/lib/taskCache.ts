import localforage from "localforage";
import { Task } from "@/types/task";

const STORE_KEY = "activity-console-tasks";

const store = localforage.createInstance({
  name: "activity-console",
  storeName: "tasks",
});

export async function cacheTasks(tasks: Task[]): Promise<void> {
  try {
    await store.setItem(STORE_KEY, tasks);
  } catch {
    // Silently fail – cache is best-effort
  }
}

export async function getCachedTasks(): Promise<Task[]> {
  try {
    const cached = await store.getItem<Task[]>(STORE_KEY);
    return cached ?? [];
  } catch {
    return [];
  }
}
