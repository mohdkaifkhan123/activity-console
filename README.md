# Activity Console

## Overview

Activity Console is a task-management dashboard built with Next.js, React, TypeScript, and Redux Toolkit. It is designed to simulate a real annotator workflow where users can browse tasks, filter them, inspect details, and watch live updates arrive from a backend feed.

The application was implemented to handle messy, inconsistent API payloads, stream AI-generated summaries safely, and give the user a responsive console experience with local caching and test coverage.

## What has been implemented

### 1. Task console UI
The app presents a polished task list with:
- A searchable task table
- Status and type filters
- Sorting controls
- Pagination
- A detail panel for the selected task
- A summary panel that shows streamed AI content

### 2. Data normalization and resilience
The app does not assume the backend payload is clean. It normalizes inconsistent values such as:
- Unknown or unexpected task statuses
- Missing or malformed timestamps
- String-based numeric values
- Null or incomplete assignee data
- Unusual task types

This makes the UI robust even when the mock backend returns imperfect data.

### 3. Live task updates
The app listens to a WebSocket feed and updates task state in real time. This allows the UI to react to changes such as:
- Task updates
- Assignment events
- Annotation activity

If a live event references a task not already loaded, the app can safely materialize it and keep the UI stable.

### 4. Streamed AI summaries
The app fetches a streamed markdown summary for the selected task and renders it progressively. The summary is displayed with safe markdown rendering so potentially unsafe content is sanitized before being shown.

### 5. Offline-friendly caching
On startup, the app loads cached task data from IndexedDB and then revalidates it against the server. This gives the user a fast initial experience while still refreshing the latest data.

### 6. Testing
The project includes unit and integration tests for:
- Payload normalization
- Redux selectors
- Main page rendering behavior

## What the mock server is

The mock server is a local backend service that simulates a real task API and event stream. It exists so the frontend can be developed and tested without needing a production service.

### Purpose of the mock server
The mock server provides:
- A REST endpoint for fetching paginated task data
- WebSocket updates for live task events
- A streaming endpoint for AI-like summary content

This allows the frontend to exercise the full experience of loading data, reacting to updates, and rendering streamed content.

### How it works
The mock server runs locally on:
- HTTP API: http://localhost:4000
- WebSocket feed: ws://localhost:4000/ws

It returns sample task data that includes fields such as title, status, type, assignee, annotation count, and timestamps. The data intentionally contains some messy values so the frontend normalization layer is exercised.

## How the app works

### Startup flow
When the app loads:
1. The Redux store is initialized.
2. The app attempts to load cached tasks from IndexedDB.
3. It then fetches fresh task data from the mock API.
4. The task list is rendered and the first available task is selected by default.

### Task browsing flow
Users can:
- Search for tasks by title or assignee
- Filter by status and type
- Sort the list by different fields
- Navigate among pages
- Click a task row to inspect its details

### Detail and summary flow
When a task is selected:
- Details such as assignee, updated time, and annotation count are shown
- A request is made for the task summary stream
- The summary appears progressively as chunks arrive

### Live update flow
As updates arrive over WebSocket:
- The store is updated with the new task state
- The UI reflects the changed task data immediately
- The app remains stable even if some events refer to unseen tasks

## Technology stack

### Frontend
- Next.js for the app framework and routing
- React for component rendering
- TypeScript for type safety

### State management
- Redux Toolkit for global state
- React Redux for connecting components to the store

### Styling
- Tailwind CSS for the UI design system

### Data and persistence
- localforage for IndexedDB-based caching

### Markdown and safety
- react-markdown for rendering markdown content
- remark-gfm for GitHub-flavored markdown support
- rehype-sanitize for safe rendering of streamed content

### Backend simulation
- Express for the mock server
- ws for WebSocket communication

### Testing
- Jest
- React Testing Library
- ts-jest

## Project structure

- src/app: app shell, layout, page, and providers
- src/hooks: live feed and streamed summary hooks
- src/lib: normalization logic and cache helpers
- src/store: Redux slices, selectors, and store setup
- src/types: shared task domain types
- mock-server: local mock backend implementation

## How to run locally

### 1. Install dependencies
From the project root:
- npm install

### 2. Start the mock server
In one terminal:
- cd mock-server
- npm install
- npm start

### 3. Start the app
In a second terminal:
- cd ..
- npm run dev

Then open:
- http://localhost:3000

The app will use:
- Mock API: http://localhost:4000
- WebSocket feed: ws://localhost:4000/ws

## Verification

The project has been verified with:
- npm run build
- npm test

These commands confirm that the app compiles successfully and the implemented tests pass.

