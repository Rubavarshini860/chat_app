# MERN Chat App (BlueChat)

Dark blue + light blue theme chat app. React (Vite) frontend, Express + MongoDB + Socket.io backend.

## Folders
- `backend/` your original backend (only the bugs fixed, see list below)
- `frontend/` new React app
- `postman/` Postman collection to test the APIs

## Run
1. Backend: `cd backend`, `npm install`
2. Fill `backend/.env` (see `.env.example`): `MONGO_URI`, `JWT_SECRET`
3. Start backend: `npm run dev` (runs on http://localhost:5000)
4. Frontend: `cd frontend`, `npm install`, `npm run dev` (runs on http://localhost:5173)
5. Open two browsers (or one normal + one incognito), register 2 users and chat.

## Backend fixes (only wrong things changed)
- `server.js`: socket CORS `https://localhost:5173` -> `http://localhost:5173`
- `server.js`: `isObjectIdOrHexString.emit` -> `io.emit`
- `server.js`: `sendMessage` handler had `date`, `uderSocketMap`, `DataTransfer.receiver`, `receiveMEssage` -> `data`, `userSocketMap`, `data.receiver`, `receiveMessage`
- `middleware/auth.js`: `authorizatation` -> `authorization`, `splitin` -> `split`, `yoken` -> `token`
- `routes/messages.js`: `models/Message` -> `models/message` (file name case), `message` vs `messages` variable, `requestAnimationFrame.user` -> `req.user`
- `routes/auth.js`: register now returns "Username and password required" if either is empty

## Postman
Import `postman/MERN-Chat.postman_collection.json`. Run in order: Register, Login (token saves automatically), Get users, Send message, Get messages. Change the `receiver` collection variable to another registered username.

## Socket events
- client -> `userOnline` (username)
- server -> `onlineUsers` (array of usernames)
- client -> `sendMessage` (saved message object)
- server -> `receiveMessage` (message object)
