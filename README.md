# NovaChat AI — Backend API (`ai-chatbot-API`)

A clean **MERN** backend built with **Node.js**, **Express**, **MongoDB (Mongoose)**, and **Google Gemini** (via the OpenAI-compatible SDK with tool/function calling).

## Features
- **JWT Authentication**: Register, sign in, and verify sessions (`/api/auth/register`, `/api/auth/login`, `/api/auth/me`).
- **Multi-Thread Chat History**: Create, list, read, and delete conversations per user (`/api/chat/*`).
- **AI Tool Calling**: The AI assistant can call live backend tools:
  - `getCurrentTime`: Formatted date & time for any IANA timezone.
  - `getWeather`: Live weather via OpenWeatherMap.
  - `getToDoList` & `addToDoItem`: Reads and writes directly to your MongoDB `ToDo` collection.
- **Demo Mode Fallback**: If `AI_API_KEY` is not set, the API still responds in Demo Mode so you can test the UI immediately.

---

## Quick Start (For Junior Developers)

### 1. Prerequisites
- **Node.js** 18+ (tested on Node 26)
- **MongoDB** (local MongoDB Community Server or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)
- **Free Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/apikey) (no credit card required)

### 2. Install & Configure
```bash
npm install
cp .env.example .env
```
Open `.env` and fill in:
- `MONGO_URI` (e.g. `mongodb://127.0.0.1:27017/ai-chatbot`)
- `JWT_SECRET` (any long random string)
- `AI_API_KEY` (your free Gemini key from Google AI Studio)
- `WEATHER_API_KEY` *(optional)*

### 3. Run the Server
```bash
# Development (auto-reloads on file changes)
npm run dev

# Production
npm start
```
The API runs at `http://localhost:5000`. Verify it by opening `http://localhost:5000/api/health`.

### 4. Run Automated Tests
```bash
npm test
```

---

## API Reference

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | No | Health check |
| `POST` | `/api/auth/register` | No | Create account & get JWT |
| `POST` | `/api/auth/login` | No | Sign in & get JWT |
| `GET` | `/api/auth/me` | Bearer | Get current user profile |
| `GET` | `/api/chat/conversations` | Bearer | List user's chat threads |
| `POST` | `/api/chat/conversations` | Bearer | Create a new chat thread |
| `GET` | `/api/chat/conversations/:id` | Bearer | Get messages in a thread |
| `DELETE` | `/api/chat/conversations/:id` | Bearer | Delete a chat thread |
| `POST` | `/api/chat` | Bearer | Send message & get AI reply |
| `GET` | `/api/todos` | Bearer | List user's To-Dos |
| `POST` | `/api/todos` | Bearer | Create a To-Do |
| `PUT` | `/api/todos/:id` | Bearer | Update/toggle a To-Do |
| `DELETE` | `/api/todos/:id` | Bearer | Delete a To-Do |
