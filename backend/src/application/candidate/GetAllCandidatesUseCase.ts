import { ICandidateRepository } from '../../domain/candidate/ICandidateRepository';
import { CandidateResponseDTO } from './dto/CandidateResponseDTO';
import { CandidateMapper } from './CandidateMapper';

export class GetAllCandidatesUseCase {
  constructor(private readonly candidateRepo: ICandidateRepository) {}

  async execute(): Promise<CandidateResponseDTO[]> {
    const candidates = await this.candidateRepo.findAll();
    return candidates.map(CandidateMapper.toResponseDTO);
  }
}
