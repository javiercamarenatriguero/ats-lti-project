import { Request, Response } from 'express';
import { CreateCandidateUseCase } from '../../../application/candidate/CreateCandidateUseCase';
import { GetCandidateByIdUseCase } from '../../../application/candidate/GetCandidateByIdUseCase';
import { GetAllCandidatesUseCase } from '../../../application/candidate/GetAllCandidatesUseCase';
import { AppError } from '../../../domain/candidate/errors/CandidateErrors';

export class CandidateController {
  constructor(
    private readonly createCandidateUseCase: CreateCandidateUseCase,
    private readonly getCandidateByIdUseCase: GetCandidateByIdUseCase,
    private readonly getAllCandidatesUseCase: GetAllCandidatesUseCase,
  ) {}

  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const results = await this.getAllCandidatesUseCase.execute();
      res.status(200).json(results);
    } catch (err: unknown) {
      console.error(err);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async create(req: Request, res: Response): Promise<void> {
    try {
      const body = req.body as Record<string, string>;

      let educations;
      let workExperiences;

      try {
        educations = body.educations ? JSON.parse(body.educations) : [];
        workExperiences = body.workExperiences ? JSON.parse(body.workExperiences) : [];
      } catch {
        res.status(400).json({ error: 'educations and workExperiences must be valid JSON arrays' });
        return;
      }

      const result = await this.createCandidateUseCase.execute({
        firstName: body.firstName,
        lastName: body.lastName,
        email: body.email,
        phone: body.phone || undefined,
        address: body.address || undefined,
        educations,
        workExperiences,
        cvFile: req.file,
      });

      res.status(201).json(result);
    } catch (err: unknown) {
      if (err instanceof AppError) {
        res.status(err.statusCode).json({ error: err.message });
      } else {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        res.status(400).json({ error: 'id must be a valid integer' });
        return;
      }

      const result = await this.getCandidateByIdUseCase.execute(id);
      res.status(200).json(result);
    } catch (err: unknown) {
      if (err instanceof AppError) {
        res.status(err.statusCode).json({ error: err.message });
      } else {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }
}
