<<<<<<< HEAD
# Job Portal System

Production-ready MERN job portal built as a monorepo with a React 19 + Vite client and an Express + MongoDB backend.

## Phase 1

This phase establishes:

- Monorepo structure
- Backend and frontend package setup
- MongoDB connection layer
- Authentication foundation with JWT, refresh tokens, email verification, forgot/reset password, and profile updates
- Secure client auth shell with protected routes

## Workspace Structure

- `client/` - React frontend
- `server/` - Express API
- `docs/` - project documentation
- `uploads/` - file storage for local development
- `docker/` - container assets
- `nginx/` - reverse proxy assets

## Prerequisites

- Node.js 20+
- MongoDB
- SMTP credentials for email delivery
- Cloudinary credentials for image uploads

## Scripts

From the repository root:

- `npm run dev` - run client and server in parallel
- `npm run dev:server` - run only the API
- `npm run dev:client` - run only the client
- `npm start` - start the API in production mode

## Environment

Copy the example environment files in `server/.env.example` and `client/.env.example`.

## Notes

Later phases will add the remaining domain models, job workflows, dashboards, AI resume matching, testing, and deployment hardening.
=======
# jobportal
>>>>>>> a36a443a8b38c76cf5e11a95300f2fdfe0e6fc88
