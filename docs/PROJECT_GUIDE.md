# Detailed Project Guide

## 1. Project purpose

This project is a task-console application that displays a feed of annotation tasks, allows filtering and selection, and shows a streamed AI-style summary for the selected task. The app is built to be resilient to messy backend data and to demonstrate live updates from a mock server.

The main goals of the project are:
- Display and manage task data in a clean UI
- Normalize inconsistent API payloads safely
- Handle live updates over WebSocket
- Render streamed markdown content securely
- Cache task data locally for a better startup experience
- Provide tests to verify critical behavior

---

## 2. File-by-file explanation

### 2.1 package.json
Purpose:
- Declares project metadata and scripts.
- Lists dependencies required for Next.js, React, Redux, markdown rendering, local caching, and testing.

Why it matters:
- It controls how the app is started, tested, and built.
- It also defines the runtime libraries needed for the mock server and frontend.

Key scripts:
- npm run dev: starts the Next.js development server
- npm run build: builds the production app
- npm run test: runs Jest tests

### 2.2 next.config.ts
Purpose:
- Configures the Next.js application.

Why it matters:
- Ensures the app works with the current setup and build pipeline.

### 2.3 tsconfig.json
Purpose:
- Configures TypeScript compiler options.

Why it matters:
- Enables alias paths like @/ for cleaner imports.
- Defines strictness and module resolution settings used throughout the project.

### 2.4 jest.config.ts
Purpose:
- Configures Jest for running tests.

Why it matters:
- Tells Jest how to transform TypeScript and JSX files.
- Enables the test environment for React-based components.

### 2.5 jest.setup.ts
Purpose:
- Sets up the testing environment.

Why it matters:
- Imports jest-dom so DOM assertions become easier and more expressive.

### 2.6 tailwind.config.ts
Purpose:
- Configures Tailwind CSS.

Why it matters:
- Defines the styling pipeline for the UI.

### 2.7 postcss.config.js
Purpose:
- Configures PostCSS for Tailwind processing.

Why it matters:
- Ensures CSS is compiled correctly for the app.

### 2.8 src/app/layout.tsx
Purpose:
- Defines the top-level layout of the app.

What it does:
- Wraps the page content in the global application layout.
- Adds the Redux provider so the app can use shared state anywhere in the tree.

Why it matters:
- In Next.js App Router, the layout is the proper place to provide global wrappers such as providers.

### 2.9 src/app/providers.tsx
Purpose:
- Creates and provides the Redux store to the app.

What it does:
- Uses react-redux Provider.
- Creates a store instance with the custom store factory.

Why it matters:
- Without this provider, React components using Redux hooks would fail during rendering.

### 2.10 src/app/page.tsx
Purpose:
- Contains the main UI of the application.

What it does:
- Renders the task list, filters, pagination, selection panel, and summary panel.
- Connects to Redux state using selectors.
- Uses hooks for live updates and streamed summary rendering.
- Displays safe markdown content from the summary stream.

Why it matters:
- This is the main user-facing component of the app.
- It combines UI, state, and side-effect orchestration in one place.

### 2.11 src/app/globals.css
Purpose:
- Contains the global CSS for the app.

What it does:
- Imports Tailwind base layers and custom global styles.

Why it matters:
- It ensures the app starts with the expected visual styles.

### 2.12 src/types/task.ts
Purpose:
- Defines the internal data model for tasks.

What it contains:
- TaskStatus enum
- TaskType union
- Task interface for normalized UI data
- RawTask interface for incoming messy payloads
- PaginatedResponse for API responses

Why it matters:
- Keeps the UI code independent from the raw backend structure.
- Makes the app easier to reason about and safer to maintain.

### 2.13 src/lib/normalize.ts
Purpose:
- Converts messy backend data into a clean internal task shape.

What it does:
- Maps unknown statuses to a safe fallback
- Normalizes unknown task types
- Converts timestamps safely
- Handles string-based counts and invalid values
- Provides default assignee information when missing

Why it matters:
- This is the first defense against inconsistent API payloads.
- It prevents crashes and ensures the UI always receives valid data.

### 2.14 src/lib/taskCache.ts
Purpose:
- Persists the latest task list in IndexedDB.

What it does:
- Saves task data locally with localforage
- Loads previously cached tasks on startup

Why it matters:
- Improves user experience by showing something immediately even before the network request finishes.

### 2.15 src/store/store.ts
Purpose:
- Creates and configures the Redux store.

What it does:
- Sets up the root reducer and initializes the store.
- Exposes typed dispatch and state helpers.

Why it matters:
- Centralizes app state management and gives the app a predictable flow of updates.

### 2.16 src/store/tasksSlice.ts
Purpose:
- Holds task-related state and async actions.

What it does:
- Stores tasks in an entity adapter
- Handles loading, pagination, filters, sorting, and selected task state
- Implements thunks for loading tasks from server and cache
- Handles live update actions from WebSocket events

Why it matters:
- This is the core state layer of the application.
- It keeps the UI simple by centralizing all task-state updates.

### 2.17 src/store/selectors.ts
Purpose:
- Contains memoized selectors for derived state.

What it does:
- Selects all tasks
- Selects filtered and sorted tasks
- Selects pagination and loading state
- Selects the currently chosen task and stale status

Why it matters:
- Keeps components clean and prevents unnecessary re-renders.

### 2.18 src/hooks/useTaskFeed.ts
Purpose:
- Subscribes to the WebSocket feed.

What it does:
- Opens a connection to the mock server
- Listens for live task events
- Dispatches actions into the Redux store
- Handles reconnect logic and unknown task IDs gracefully

Why it matters:
- This makes the app feel live and reactive.
- It demonstrates integration with real-time event-driven systems.

### 2.19 src/hooks/useStreamedSummary.ts
Purpose:
- Fetches and progressively renders the task summary stream.

What it does:
- Calls the SSE or streaming endpoint
- Appends partial content as it arrives
- Cancels previous requests when the selected task changes
- Handles loading and error states

Why it matters:
- Demonstrates a realistic streaming UX without blocking the UI.

### 2.20 mock-server/server.js
Purpose:
- Implements the mock backend.

What it does:
- Serves task data over HTTP
- Publishes WebSocket events
- Sends streaming summary chunks to the frontend

Why it matters:
- It gives the frontend a realistic environment to interact with.

### 2.21 mock-server/package.json
Purpose:
- Declares scripts and dependencies for the mock server.

What it does:
- Defines how to start the server.

Why it matters:
- Keeps the backend simulation isolated from the main app.

---

## 3. How the data flow works

### Step 1: App startup
- The app initializes the Redux store.
- It tries to load cached tasks from IndexedDB.
- It then fetches fresh tasks from the mock API.

### Step 2: Task list rendering
- The task slice stores normalized tasks.
- Selectors derive the visible list using filters, search, sort, and pagination.

### Step 3: User interaction
- The user searches, filters, sorts, paginates, and clicks a task.
- The selection state updates and the summary hook is triggered.

### Step 4: Live updates
- WebSocket events update the store immediately.
- The UI re-renders based on the new state.

### Step 5: Summary streaming
- The summary hook requests streamed content for the selected task.
- The content is appended incrementally and rendered as markdown.

---

## 4. Why normalization is important

A real backend often sends inconsistent data. For example:
- status may be null, unknown, or a different casing
- count values may come as strings instead of numbers
- timestamps may be invalid or missing
- assignee details may be absent

If the UI directly trusts this data, it may break or render incorrectly. The normalization layer solves this by converting everything into a predictable internal shape.

---

## 5. Why Redux was used

Redux Toolkit was chosen because the app has:
- Shared state across multiple components
- Async logic for fetching data and caching
- Real-time updates from WebSocket
- Derived selectors for filtering and rendering

It keeps the application state predictable and easier to test.

---

## 6. Why local caching was added

The local cache improves the experience by:
- Showing data immediately when the app loads
- Reducing the perceived loading time
- Allowing the app to remain useful even if the network is slow or temporarily unavailable

---

## 7. Why markdown safety matters

The streamed AI summary is untrusted content. If it were rendered directly without sanitization, it could potentially contain unsafe HTML or script-like content.

The app uses:
- react-markdown for parsing the markdown
- rehype-sanitize to remove unsafe output before rendering

This makes the summary safe to show in the browser.

---

## 8. Common interview questions and strong answers

### Q1: Why did you normalize the task data?
Answer:
Because real-world APIs are often inconsistent. Normalization ensures that the frontend always receives a predictable structure, which makes the UI more robust and reduces the chance of runtime errors.

### Q2: Why use Redux Toolkit instead of local component state?
Answer:
The app has state that needs to be shared across multiple UI areas and updated from asynchronous and real-time sources. Redux Toolkit provides a structured way to manage that state with predictable updates and testable logic.

### Q3: What is the purpose of the mock server?
Answer:
The mock server simulates a production-like backend so the frontend can be developed and tested without depending on a real service. It provides data, events, and streaming responses.

### Q4: Why is caching important in this app?
Answer:
Caching improves perceived performance and makes the app feel faster. It also helps the app remain useful when the network connection is weak or unavailable.

### Q5: How did you make the streamed summary safe?
Answer:
I rendered the content using markdown parsing with sanitization enabled so unsafe HTML-like content is removed before it reaches the DOM.

### Q6: How does the app handle live updates?
Answer:
The app subscribes to a WebSocket feed and dispatches incoming events into Redux. The state is updated in real time, and the UI re-renders based on those updates.

### Q7: Why did you use selectors?
Answer:
Selectors keep the UI components focused on presentation while deriving the right data from the store. They also help avoid redundant calculations and make state access more reusable.

### Q8: What problem does the provider solve?
Answer:
The provider gives all components access to the Redux store. Without it, hooks such as useSelector and useDispatch would not work correctly.

### Q9: What would you improve next?
Answer:
I would add stronger error recovery for WebSocket reconnects, more comprehensive end-to-end tests, and richer task detail views.

---

## 9. Summary

This project demonstrates a practical full-stack-style frontend architecture that combines:
- A modern React/Next.js UI
- Strong state management with Redux
- Backend simulation through a mock server
- Safe handling of streaming markdown content
- Local caching and resilient data handling

It is a good example of building a production-like application with attention to robustness, maintainability, and user experience.
