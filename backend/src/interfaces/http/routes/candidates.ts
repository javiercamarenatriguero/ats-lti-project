import { Router } from 'express';
import { upload } from '../../middleware/upload';
import { CandidateController } from '../controllers/CandidateController';
import { PrismaCandidateRepository } from '../../../infrastructure/persistence/PrismaCandidateRepository';
import { CreateCandidateUseCase } from '../../../application/candidate/CreateCandidateUseCase';
import { GetCandidateByIdUseCase } from '../../../application/candidate/GetCandidateByIdUseCase';
import { GetAllCandidatesUseCase } from '../../../application/candidate/GetAllCandidatesUseCase';
import { ICandidateRepository } from '../../../domain/candidate/ICandidateRepository';

/**
 * @swagger
 * components:
 *   schemas:
 *     Education:
 *       type: object
 *       required: [institution, degree, startYear]
 *       properties:
 *         institution: { type: string }
 *         degree: { type: string }
 *         startYear: { type: integer }
 *         endYear: { type: integer, nullable: true }
 *     WorkExperience:
 *       type: object
 *       required: [company, jobTitle, startDate]
 *       properties:
 *         company: { type: string }
 *         jobTitle: { type: string }
 *         startDate: { type: string, format: date }
 *         endDate: { type: string, format: date, nullable: true }
 *         description: { type: string, nullable: true }
 *     CvDocument:
 *       type: object
 *       properties:
 *         id: { type: integer }
 *         originalFilename: { type: string }
 *         mimeType: { type: string }
 *         fileSize: { type: integer }
 *         uploadedAt: { type: string, format: date-time }
 *     Candidate:
 *       type: object
 *       properties:
 *         id: { type: integer }
 *         firstName: { type: string }
 *         lastName: { type: string }
 *         email: { type: string }
 *         phone: { type: string, nullable: true }
 *         address: { type: string, nullable: true }
 *         educations:
 *           type: array
 *           items: { $ref: '#/components/schemas/Education' }
 *         workExperiences:
 *           type: array
 *           items: { $ref: '#/components/schemas/WorkExperience' }
 *         cvDocument:
 *           $ref: '#/components/schemas/CvDocument'
 *           nullable: true
 *         createdAt: { type: string, format: date-time }
 */

/**
 * @swagger
 * /api/candidates:
 *   get:
 *     summary: List all candidates
 *     tags: [Candidates]
 *     responses:
 *       200:
 *         description: List of candidates
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Candidate' }
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/candidates:
 *   post:
 *     summary: Create a new candidate
 *     tags: [Candidates]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [firstName, lastName, email]
 *             properties:
 *               firstName: { type: string }
 *               lastName: { type: string }
 *               email: { type: string, format: email }
 *               phone: { type: string }
 *               address: { type: string }
 *               educations: { type: string, description: 'JSON array of Education objects' }
 *               workExperiences: { type: string, description: 'JSON array of WorkExperience objects' }
 *               cv: { type: string, format: binary, description: 'PDF or DOCX file, max 10 MB' }
 *     responses:
 *       201:
 *         description: Candidate created successfully
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Candidate' }
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error: { type: string }
 *       409:
 *         description: Email already in use
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error: { type: string }
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/candidates/{id}:
 *   get:
 *     summary: Get a candidate by ID
 *     tags: [Candidates]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *         description: Candidate ID
 *     responses:
 *       200:
 *         description: Candidate found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Candidate' }
 *       404:
 *         description: Candidate not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error: { type: string }
 *       500:
 *         description: Internal server error
 */

export function createCandidateRouter(repo?: ICandidateRepository): Router {
  const router = Router();
  const candidateRepo = repo ?? new PrismaCandidateRepository();
  const createUseCase = new CreateCandidateUseCase(candidateRepo);
  const getUseCase = new GetCandidateByIdUseCase(candidateRepo);
  const getAllUseCase = new GetAllCandidatesUseCase(candidateRepo);
  const controller = new CandidateController(createUseCase, getUseCase, getAllUseCase);

  router.get('/', (req, res) => controller.getAll(req, res));

  router.post(
    '/',
    (req, res, next) => {
      upload.single('cv')(req, res, (err: unknown) => {
        if (err) return res.status(400).json({ error: (err as Error).message });
        next();
      });
    },
    (req, res) => controller.create(req, res),
  );

  router.get('/:id', (req, res) => controller.getById(req, res));

  return router;
}

export const candidateRouter = createCandidateRouter();
