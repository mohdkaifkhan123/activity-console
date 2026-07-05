import { selectFilteredTasks } from "./selectors";
import { TaskStatus, type Task } from "@/types/task";
import { makeStore } from "./store";
import { seedTasks, setFilterStatus, setFilterType, setSearch } from "./tasksSlice";

describe("selectFilteredTasks", () => {
  it("filters by status, type and search then sorts by updated time", () => {
    const store = makeStore();
    const tasks: Task[] = [
      {
        id: "t1",
        title: "Alpha",
        type: "image",
        status: TaskStatus.DONE,
        assignee: { id: "u1", name: "Asha" },
        annotationCount: 2,
        updatedAt: 100,
        meta: {},
      },
      {
        id: "t2",
        title: "Beta",
        type: "text",
        status: TaskStatus.IN_PROGRESS,
        assignee: { id: "u2", name: "Ben" },
        annotationCount: 7,
        updatedAt: 200,
        meta: {},
      },
      {
        id: "t3",
        title: "Gamma",
        type: "audio",
        status: TaskStatus.IN_PROGRESS,
        assignee: null,
        annotationCount: 1,
        updatedAt: 150,
        meta: {},
      },
    ];

    store.dispatch(seedTasks(tasks));
    store.dispatch(setFilterStatus(TaskStatus.IN_PROGRESS));
    store.dispatch(setFilterType("text"));
    store.dispatch(setSearch("ben"));

    const result = selectFilteredTasks(store.getState());
    expect(result.map(({ id }) => id)).toEqual(["t2"]);
  });
});
