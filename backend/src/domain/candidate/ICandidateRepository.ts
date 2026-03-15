import { Candidate } from './Candidate';

export interface ICandidateRepository {
  save(candidate: Candidate): Promise<Candidate>;
  findById(id: number): Promise<Candidate | null>;
  findAll(): Promise<Candidate[]>;
  existsByEmail(email: string): Promise<boolean>;
}
