import request from 'supertest';
import express from 'express';
import { createCandidateRouter } from '../interfaces/http/routes/candidates';
import { ICandidateRepository } from '../domain/candidate/ICandidateRepository';
import { Candidate } from '../domain/candidate/Candidate';
import { Email } from '../domain/candidate/valueObjects/Email';

jest.mock('../interfaces/middleware/upload', () => ({
  upload: {
    single: () => (req: any, _res: any, next: any) => {
      req.file = undefined;
      next();
    },
  },
}));

function buildMockRepo(
  overrides: Partial<ICandidateRepository> = {},
): jest.Mocked<ICandidateRepository> {
  return {
    save: jest.fn(),
    findById: jest.fn(),
    findAll: jest.fn(),
    existsByEmail: jest.fn(),
    ...overrides,
  } as jest.Mocked<ICandidateRepository>;
}

function buildApp(repo: ICandidateRepository) {
  const app = express();
  app.use(express.json());
  app.use('/api/candidates', createCandidateRouter(repo));
  return app;
}

function makeMockCandidate(): Candidate {
  return new Candidate({
    id: 1,
    firstName: 'María',
    lastName: 'García',
    email: new Email('maria.garcia@example.com'),
    educations: [],
    workExperiences: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  });
}

describe('POST /api/candidates', () => {
  it('returns 201 with created candidate on valid payload', async () => {
    const repo = buildMockRepo({
      existsByEmail: jest.fn().mockResolvedValue(false),
      save: jest.fn().mockResolvedValue(makeMockCandidate()),
    });
    const app = buildApp(repo);

    const res = await request(app)
      .post('/api/candidates')
      .set('Content-Type', 'application/json')
      .send({ firstName: 'María', lastName: 'García', email: 'maria.garcia@example.com' });

    expect(res.status).toBe(201);
    expect(res.body.id).toBe(1);
    expect(res.body.email).toBe('maria.garcia@example.com');
  });

  it('returns 400 when service throws validation error (missing firstName)', async () => {
    const repo = buildMockRepo({ existsByEmail: jest.fn().mockResolvedValue(false) });
    const app = buildApp(repo);

    const res = await request(app)
      .post('/api/candidates')
      .set('Content-Type', 'application/json')
      .send({ lastName: 'García', email: 'test@example.com' });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/firstName/i);
  });

  it('returns 400 when service throws validation error for invalid email', async () => {
    const repo = buildMockRepo();
    const app = buildApp(repo);

    const res = await request(app)
      .post('/api/candidates')
      .set('Content-Type', 'application/json')
      .send({ firstName: 'Juan', lastName: 'Pérez', email: 'not-an-email' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeTruthy();
  });

  it('returns 409 on duplicate email', async () => {
    const repo = buildMockRepo({ existsByEmail: jest.fn().mockResolvedValue(true) });
    const app = buildApp(repo);

    const res = await request(app)
      .post('/api/candidates')
      .set('Content-Type', 'application/json')
      .send({ firstName: 'María', lastName: 'García', email: 'duplicate@example.com' });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already exists/i);
  });

  it('returns 201 when no cv file is provided', async () => {
    const repo = buildMockRepo({
      existsByEmail: jest.fn().mockResolvedValue(false),
      save: jest.fn().mockResolvedValue(makeMockCandidate()),
    });
    const app = buildApp(repo);

    const res = await request(app)
      .post('/api/candidates')
      .set('Content-Type', 'application/json')
      .send({ firstName: 'María', lastName: 'García', email: 'maria.garcia@example.com' });

    expect(res.status).toBe(201);
  });
});

describe('GET /api/candidates/:id', () => {
  it('returns 200 with the candidate when found', async () => {
    const repo = buildMockRepo({ findById: jest.fn().mockResolvedValue(makeMockCandidate()) });
    const app = buildApp(repo);

    const res = await request(app).get('/api/candidates/1');

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(1);
  });

  it('returns 404 when candidate does not exist', async () => {
    const repo = buildMockRepo({ findById: jest.fn().mockResolvedValue(null) });
    const app = buildApp(repo);

    const res = await request(app).get('/api/candidates/999');

    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/not found/i);
  });
});
