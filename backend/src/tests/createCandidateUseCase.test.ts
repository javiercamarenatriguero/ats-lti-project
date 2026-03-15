import { CreateCandidateUseCase } from '../application/candidate/CreateCandidateUseCase';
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

function makeSavedCandidate(overrides: Partial<ConstructorParameters<typeof Candidate>[0]> = {}): Candidate {
  return new Candidate({
    id: 1,
    firstName: 'María',
    lastName: 'García',
    email: new Email('maria.garcia@example.com'),
    phone: '+34 600 000 000',
    address: 'Calle Mayor 1, Madrid',
    educations: [],
    workExperiences: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  });
}

describe('CreateCandidateUseCase', () => {
  const validInput = {
    firstName: 'María',
    lastName: 'García',
    email: 'maria.garcia@example.com',
    phone: '+34 600 000 000',
    address: 'Calle Mayor 1, Madrid',
    educations: [
      { institution: 'Universidad Complutense', degree: 'Informática', startYear: 2015, endYear: 2019 },
    ],
    workExperiences: [
      { company: 'Acme', jobTitle: 'Dev', startDate: '2019-09-01', endDate: '2023-01-01', description: 'Dev work' },
    ],
  };

  it('creates a candidate with all fields', async () => {
    const repo = buildMockRepo({
      existsByEmail: jest.fn().mockResolvedValue(false),
      save: jest.fn().mockResolvedValue(makeSavedCandidate()),
    });
    const useCase = new CreateCandidateUseCase(repo);

    const result = await useCase.execute(validInput);

    expect(repo.save).toHaveBeenCalledTimes(1);
    expect(result.id).toBe(1);
  });

  it('creates a candidate without optional fields', async () => {
    const minimal = { firstName: 'Juan', lastName: 'Pérez', email: 'juan@example.com' };
    const repo = buildMockRepo({
      existsByEmail: jest.fn().mockResolvedValue(false),
      save: jest.fn().mockResolvedValue(
        new Candidate({
          id: 2,
          firstName: 'Juan',
          lastName: 'Pérez',
          email: new Email('juan@example.com'),
          educations: [],
          workExperiences: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      ),
    });
    const useCase = new CreateCandidateUseCase(repo);

    const result = await useCase.execute(minimal);

    expect(result.id).toBe(2);
  });

  it('throws 400 when firstName is empty', async () => {
    const repo = buildMockRepo({ existsByEmail: jest.fn().mockResolvedValue(false) });
    const useCase = new CreateCandidateUseCase(repo);

    await expect(useCase.execute({ ...validInput, firstName: '' })).rejects.toMatchObject({
      statusCode: 400,
    });
    expect(repo.save).not.toHaveBeenCalled();
  });

  it('throws 400 when lastName is empty', async () => {
    const repo = buildMockRepo({ existsByEmail: jest.fn().mockResolvedValue(false) });
    const useCase = new CreateCandidateUseCase(repo);

    await expect(useCase.execute({ ...validInput, lastName: '   ' })).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  it('throws 400 when email format is invalid', async () => {
    const repo = buildMockRepo();
    const useCase = new CreateCandidateUseCase(repo);

    await expect(useCase.execute({ ...validInput, email: 'not-an-email' })).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  it('throws 409 on duplicate email', async () => {
    const repo = buildMockRepo({ existsByEmail: jest.fn().mockResolvedValue(true) });
    const useCase = new CreateCandidateUseCase(repo);

    await expect(useCase.execute(validInput)).rejects.toMatchObject({ statusCode: 409 });
  });

  it('throws 400 when Education endYear is less than startYear', async () => {
    const repo = buildMockRepo({ existsByEmail: jest.fn().mockResolvedValue(false) });
    const useCase = new CreateCandidateUseCase(repo);

    const badEducation = {
      ...validInput,
      educations: [{ institution: 'Uni', degree: 'BSc', startYear: 2020, endYear: 2018 }],
    };
    await expect(useCase.execute(badEducation)).rejects.toMatchObject({ statusCode: 400 });
  });

  it('throws 400 when WorkExperience endDate is before startDate', async () => {
    const repo = buildMockRepo({ existsByEmail: jest.fn().mockResolvedValue(false) });
    const useCase = new CreateCandidateUseCase(repo);

    const badExperience = {
      ...validInput,
      workExperiences: [{ company: 'X', jobTitle: 'Dev', startDate: '2022-01-01', endDate: '2021-01-01' }],
    };
    await expect(useCase.execute(badExperience)).rejects.toMatchObject({ statusCode: 400 });
  });
});
