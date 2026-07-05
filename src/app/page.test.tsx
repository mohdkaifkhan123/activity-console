import { act, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { makeStore } from "@/store/store";
import Page from "./page";
import { TaskStatus } from "@/types/task";
import { seedTasks } from "@/store/tasksSlice";

jest.mock("react-markdown", () => ({ __esModule: true, default: ({ children }: { children: string }) => <div>{children}</div> }));
jest.mock("remark-gfm", () => ({ __esModule: true, default: () => null }));
jest.mock("rehype-sanitize", () => ({ __esModule: true, default: () => null }));

describe("task console page", () => {
  it("renders fetched tasks in the list", async () => {
    const store = makeStore();

    await act(async () => {
      store.dispatch(
        seedTasks([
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
        ])
      );
    });

    render(
      <Provider store={store}>
        <Page />
      </Provider>
    );

    expect(screen.getAllByText("Alpha").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Beta").length).toBeGreaterThan(0);
  });
});
