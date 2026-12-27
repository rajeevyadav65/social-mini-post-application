# TaskPlanet Social — Mini Social Post Application (Frontend)

A polished React.js (Vite) + Material UI v5 frontend mirroring the TaskPlanet **Social** experience. Includes JWT authentication, optimistic likes and comments, image uploads with validation, infinite scroll, dual dark/light themes, and a drop-in localStorage mock API layer.

## Tech Stack

- **React 19 + Vite** (JavaScript, functional components & hooks)
- **React Router v6** (protected routes, `/login`, `/signup`, `/`)
- **Material UI (MUI v5)** + Emotion + minimal custom CSS (no TailwindCSS)
- **Axios** with JWT request interceptor & 401 handler
- **Context API** (`AuthContext`, `ColorModeContext`)
- **Framer Motion** for micro-interactions and smooth transitions

## Getting Started

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Configure environment variables:
   ```env
   VITE_API_URL="http://localhost:5000/api"
   VITE_USE_MOCK="true"
   ```
   - With `VITE_USE_MOCK="true"`, all auth and post operations persist in `localStorage` via `src/services/mockApi.js`.
   - Demo account pre-seeded in mock mode: `demo@taskplanet.app` / `password123` (or create your own account on `/signup`).
   - Switch to `VITE_USE_MOCK="false"` once your Node.js + Express + MongoDB backend is running at `VITE_API_URL`.
3. Install dependencies and start the dev server:
   ```bash
   npm install
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```

## Backend API Contract

The frontend communicates with these exact endpoints:

- `POST /api/auth/signup` `{ username, email, password }` → `{ token, user }`
- `POST /api/auth/login` `{ email, password }` → `{ token, user }`
- `GET /api/posts?page=1&limit=10` → `{ posts, page, totalPages, hasMore }`
- `POST /api/posts` (`multipart/form-data` or JSON: `text?`, `image?`) → `post`
- `PUT /api/posts/:id/like` → updated `post`
- `POST /api/posts/:id/comment` `{ text }` → updated `post`

Post document shape:
```json
{
  "_id": "...",
  "user": { "_id": "...", "username": "..." },
  "text": "...",
  "imageUrl": "...",
  "likes": [{ "userId": "...", "username": "..." }],
  "comments": [{ "userId": "...", "username": "...", "text": "...", "createdAt": "..." }],
  "createdAt": "..."
}
```
