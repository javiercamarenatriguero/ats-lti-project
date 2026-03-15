# Quickstart: Añadir Candidato al Sistema

**Branch**: `001-add-candidate`

## Prerequisites

- Node.js ≥ 16 and npm installed
- Docker Desktop running

## 1. Start the Database

```bash
# From repo root
docker-compose up -d
```

Verify the `db` container is running:

```bash
docker ps
# Should show postgres container on port 5432
```

## 2. Install New Dependencies

```bash
# Backend: file upload middleware + CORS
cd backend
npm install multer cors
npm install --save-dev @types/multer @types/cors

# Frontend: form management library
cd ../frontend
npm install react-hook-form
```

## 3. Create Uploads Directory

```bash
# From repo root
mkdir -p backend/uploads
# Add to .gitignore if not already present
echo "uploads/" >> backend/.gitignore
```

## 4. Configure Environment

Ensure `backend/.env` contains:

```env
DATABASE_URL="postgresql://LTIdbUser:D1ymf8wyQEGthFR1E9xhCq@localhost:5432/LTIdb"
UPLOADS_DIR="./uploads"
MAX_FILE_SIZE_BYTES=10485760
```

## 5. Run the Database Migration

```bash
cd backend
npx prisma migrate dev --name add-candidate-model
npx prisma generate
```

This creates the `Candidate`, `Education`, `WorkExperience`, and `CvDocument` tables.

Verify:

```bash
npx prisma studio
# Opens http://localhost:5555 — confirm new models appear
```

## 6. Start the Backend

```bash
cd backend
npm run dev
# Server running at http://localhost:3010
# Swagger UI at http://localhost:3010/api-docs
```

## 7. Start the Frontend

```bash
cd frontend
npm start
# App running at http://localhost:3000
```

## 8. Test the Feature

1. Open `http://localhost:3000`
2. Click **Add Candidate** on the dashboard
3. Fill in the form — try submitting with an empty name to verify validation
4. Attach a PDF or DOCX file ≤ 10 MB
5. Submit — you should see the success confirmation message
6. Open `http://localhost:3010/api-docs` to inspect the Swagger UI

## 9. Run Tests

```bash
# Backend tests
cd backend && npm test

# Frontend tests
cd ../frontend && npm test -- --watchAll=false
```

All tests must pass before opening a pull request.

## Troubleshooting

| Symptom | Likely Cause | Fix |
|---------|--------------|-----|
| `P1001` Prisma connection error | DB container not running | `docker-compose up -d` |
| `ENOENT` on file save | `uploads/` directory missing | `mkdir -p backend/uploads` |
| CORS error in browser | Backend CORS not configured | Confirm `cors` package is installed and configured in `index.ts` |
| 409 on second submit | Duplicate email | Use a different email address |
