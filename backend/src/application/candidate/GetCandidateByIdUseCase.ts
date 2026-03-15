import { ICandidateRepository } from '../../domain/candidate/ICandidateRepository';
import { CandidateNotFoundError } from '../../domain/candidate/errors/CandidateErrors';
import { CandidateResponseDTO } from './dto/CandidateResponseDTO';
import { CandidateMapper } from './CandidateMapper';

export class GetCandidateByIdUseCase {
  constructor(private readonly candidateRepo: ICandidateRepository) {}

  async execute(id: number): Promise<CandidateResponseDTO> {
    const candidate = await this.candidateRepo.findById(id);
    if (!candidate) throw new CandidateNotFoundError(id);
    return CandidateMapper.toResponseDTO(candidate);
  }
}
