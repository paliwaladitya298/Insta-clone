# Mini Instagram (Demo)

This is a small Instagram-style demo app.

## Features

- Auth: Signup/Login with bcrypt password hashing + JWT auth
- Follow/Unfollow users (followers/following maintained)
- Create posts (image URL + caption)
- Like/Unlike posts
- Comment on posts (shows author + text)
- Feed: shows posts from users you follow (most recent first)

## Run

### Backend

1. Open a terminal in `backend/`
2. Install deps:
   - `npm install`
3. Start API:
   - `npm run dev`

Backend runs on `http://localhost:4000`.

### Frontend

1. Open a second terminal in `frontend/`
2. Install deps:
   - `npm install`
3. Start:
   - `npm run dev`

Frontend runs on `http://localhost:5173`.

## Notes

- Data is stored in `backend/db.json` (simple file DB).
- JWT secret defaults to `dev_secret_change_me` if not set.
