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
<img width="1836" height="870" alt="image" src="https://github.com/user-attachments/assets/2ffd527f-90a7-490d-a932-43446af38bd7" />

