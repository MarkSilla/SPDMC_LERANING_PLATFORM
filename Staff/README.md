# SPDMC Video Learning Platform

## Start locally

Run each command from its own terminal:

1. Start MongoDB and configure `Backend/.env` from `Backend/.env.example`.
2. In `Backend`, run `npm run dev` (API: `http://localhost:5000`).
3. In `User`, run `npm run dev` (public website: `http://localhost:5173`).
4. In `my-react-app`, run `npm run dev` (staff landing/login: `http://localhost:5174`).

The public app in `User` is served on port 5173. The staff app in `my-react-app` is served on port 5174. Both connect to the API through `VITE_API_URL` or its default, `http://localhost:5000/api`.

Video-file uploads require the Cloudinary values in `Backend/.env`. YouTube and public Facebook video links are saved as link sources; Facebook embeds require a public post.
