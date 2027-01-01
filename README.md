# CampusFix — Backend

REST API for CampusFix, a campus maintenance reporting and tracking system.

## Stack

- Node.js and Express
- TypeScript
- MongoDB Atlas with Mongoose
- Helmet, CORS and Morgan

## Requirements

- Node.js 20 or later
- npm
- MongoDB Atlas connection string

## Getting started

```bash
npm install
cp .env.example .env
```

Update `.env` with your MongoDB Atlas connection string, then run:

```bash
npm run dev
```

The API runs at `http://localhost:5000` by default.

## Health check

`GET /api/health`

Returns API status and the current database connection state.

## Initial data models

The initial model layer defines User, Report, Department, Category, Update and Attachment. Authentication and feature routes will be added in subsequent milestones.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NODE_ENV` | Runtime environment |
| `PORT` | HTTP port (default: 5000) |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `CLIENT_ORIGIN` | Allowed frontend origin |

Never commit `.env` or database credentials. Commit only `.env.example`.

## Scripts

- `npm run dev` — development server with reload
- `npm run typecheck` — TypeScript validation
- `npm run build` — compile to `dist`
- `npm start` — run compiled server

## Current implementation status

This is the backend foundation. Authentication, report CRUD, authorization, upload storage and full API documentation are planned next.
