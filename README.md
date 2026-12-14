# DrawParty

A private, browser-based multiplayer drawing and guessing game for 5–10 players.

## Features
- Create private rooms with short invite codes.
- Join a room with a nickname and invite code.
- Host-managed TXT/CSV custom word lists.
- Server-side shuffled word queue: no word repeats until the current queue is exhausted.
- Real-time canvas drawing with brush, eraser, color, size, undo-last-stroke and clear.
- Live chat and guess checking.
- Turn rotation, round timer, hints, scoring and leaderboard.
- No accounts or database required for the MVP.

## Requirements
- Node.js 20+
- npm 10+

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:5173. Create a room, then open additional browser windows (or devices on the same network) and join with the code. The game starts when 5–10 players are present.

## Word-list format
Upload `.txt` or `.csv`. Put one word or phrase per line. CSV files are treated as one entry per row; the first non-empty cell is used. Duplicates are removed case-insensitively. At least 10 unique entries are required.

Example:
```text
pizza
space station
rubber duck
mountain
```

## Environment
Client can optionally use `client/.env`:
```env
VITE_SERVER_URL=http://localhost:3001
```

Server can optionally use `server/.env` (load it with your preferred environment loader or set variables in the shell):
```env
PORT=3001
CLIENT_ORIGIN=http://localhost:5173
```

## Production deployment
Deploy `client` as a static Vite site and `server` as a persistent Node service. Set `VITE_SERVER_URL` to the public backend URL and `CLIENT_ORIGIN` to the frontend origin. Use HTTPS/WSS in production.

This MVP stores rooms in process memory. Restarting the server clears active rooms; a single backend instance is required. For multi-instance deployment, add a shared Socket.IO adapter and shared game-state store (e.g. Redis). Add rate limiting, moderation controls, and persistence before opening public access.

## Important security and fairness details
- The secret word is sent only to the current artist.
- The server validates guesses and drawing permissions.
- Drawing payloads are bounded and validated server-side.
- Invite codes are random and room membership is checked for game actions.

## Build
```bash
npm run build
```
