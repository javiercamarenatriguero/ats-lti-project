import { GetCandidateByIdUseCase } from '../application/candidate/GetCandidateByIdUseCase';
import { ICandidateRepository } from '../domain/candidate/ICandidateRepository';
import { Candidate } from '../domain/candidate/Candidate';
import { Email } from '../domain/candidate/valueObjects/Email';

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

describe('GetCandidateByIdUseCase', () => {
  it('returns the candidate DTO when found', async () => {
    const mockCandidate = new Candidate({
      id: 1,
      firstName: 'María',
      lastName: 'García',
      email: new Email('maria@example.com'),
      educations: [],
      workExperiences: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const repo = buildMockRepo({ findById: jest.fn().mockResolvedValue(mockCandidate) });
    const useCase = new GetCandidateByIdUseCase(repo);

    const result = await useCase.execute(1);

    expect(result).not.toBeNull();
    expect(result.id).toBe(1);
  });

  it('throws 404 when candidate not found', async () => {
    const repo = buildMockRepo({ findById: jest.fn().mockResolvedValue(null) });
    const useCase = new GetCandidateByIdUseCase(repo);

    await expect(useCase.execute(999)).rejects.toMatchObject({ statusCode: 404 });
  });
});
