# Deploy SPDMC to Vercel

This repository contains three separate Vercel projects. The public site, staff portal, and API each need their own Vercel project, all connected to the same Git repository.

## Before connecting Vercel

1. Push this folder to a private GitHub repository. The root `.gitignore` keeps `.env` files, `node_modules`, build output, and Vercel project files out of Git. Check `git status` before the first push and make sure no `.env` file is staged.
2. Create a MongoDB Atlas database and allow network access from the deployed API.
3. Prepare the Cloudinary cloud name, API key, and API secret. Video files are uploaded directly from the staff browser to Cloudinary with a short-lived server signature, so large files do not pass through a Vercel Function.

## Create the three Vercel projects

Import the same GitHub repository three times. Set the Root Directory for each project as follows:

| Project | Root Directory | Build |
| --- | --- | --- |
| SPDMC public site | `User` | `npm run build`, output `dist` |
| SPDMC staff portal | `my-react-app` | `npm run build:staff`, output `dist` |
| SPDMC API | `Backend` | Let Vercel detect the Express app in `src/server.js` |

The two Vite apps have `vercel.json` SPA rewrites so direct visits and refreshes on routes such as `/videos`, `/about`, and `/staff/analytics` reach React Router.

## Environment variables

Add values in **Project Settings → Environment Variables**. Add them to Production and Preview where needed, then redeploy after changing any value.

### API project (`Backend`)

- `MONGODB_URI` — MongoDB Atlas connection string
- `JWT_SECRET` — a long random secret, different from any local value
- `CLIENT_ORIGIN` — comma-separated deployed public and staff origins, for example `https://<public-project>.vercel.app,https://<staff-project>.vercel.app`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Do not set `PORT` in Vercel; Vercel supplies the serverless runtime port. Keep the Cloudinary API secret and JWT secret only on the API project.

### Public site (`User`) and staff portal (`my-react-app`)

Set `VITE_API_URL` on each project to the deployed API base URL, including `/api`, for example `https://<api-project>.vercel.app/api`. This value is public and is compiled into the frontend build; it must not contain a secret.

## Production admin account

After the API project is configured, run the existing seed script once from the `Backend` folder using the production `MONGODB_URI`, `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in your local shell environment. The seed script creates the admin or promotes the configured account without resetting an existing admin password. Do not put the admin password into frontend variables or commit it.

## Video uploads

The staff app requests an upload signature from the authenticated API, uploads the selected video directly to Cloudinary, then saves the returned video URL through the API. This avoids Vercel Function request-body limits. YouTube and Facebook URLs continue to save through the API.

## Verify after deployment

1. Open `<API_URL>/api/health`; it should return `{"ok":true}`.
2. Open the public site and refresh a nested route such as `/videos`.
3. Open the staff deployment, sign in, open `/staff/analytics`, and create a test link video.
4. Try one small video upload and confirm it appears in the public library after publishing.

## Local environment files

Copy `Backend/.env.example` to `Backend/.env` and each frontend `.env.example` to `.env` in its folder for local development. Do not copy local `.env` files into Git or Vercel deployment files.
