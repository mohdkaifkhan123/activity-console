import { normalizeTask } from "./normalize";
import { TaskStatus } from "@/types/task";

describe("normalizeTask", () => {
  it("normalizes messy task payloads into the internal domain model", () => {
    const task = normalizeTask({
      id: "t7",
      title: "Task 7",
      type: "video",
      status: "InProgress",
      assignee: null,
      annotationCount: "7",
      updatedAt: "2024-06-28T10:00:00.000Z",
      meta: { priority: "high" },
    });

    expect(task.id).toBe("t7");
    expect(task.type).toBe("unknown");
    expect(task.status).toBe(TaskStatus.IN_PROGRESS);
    expect(task.assignee).toBeNull();
    expect(task.annotationCount).toBe(7);
    expect(task.updatedAt).toBe(Date.parse("2024-06-28T10:00:00.000Z"));
    expect(task.meta).toEqual({ priority: "high" });
  });
});
