import { Email } from '../../domain/candidate/valueObjects/Email';
import { Education } from '../../domain/candidate/Education';
import { WorkExperience } from '../../domain/candidate/WorkExperience';
import { CvDocument } from '../../domain/candidate/CvDocument';
import { Candidate } from '../../domain/candidate/Candidate';
import { ICandidateRepository } from '../../domain/candidate/ICandidateRepository';
import { DuplicateEmailError } from '../../domain/candidate/errors/CandidateErrors';
import { CreateCandidateDTO } from './dto/CreateCandidateDTO';
import { CandidateResponseDTO } from './dto/CandidateResponseDTO';
import { CandidateMapper } from './CandidateMapper';

export class CreateCandidateUseCase {
  constructor(private readonly candidateRepo: ICandidateRepository) {}

  async execute(dto: CreateCandidateDTO): Promise<CandidateResponseDTO> {
    const email = new Email(dto.email);

    const exists = await this.candidateRepo.existsByEmail(email.toString());
    if (exists) throw new DuplicateEmailError();

    const educations = (dto.educations ?? []).map(
      (e) =>
        new Education({
          institution: e.institution,
          degree: e.degree,
          startYear: e.startYear,
          endYear: e.endYear,
        }),
    );

    const workExperiences = (dto.workExperiences ?? []).map(
      (w) =>
        new WorkExperience({
          company: w.company,
          jobTitle: w.jobTitle,
          startDate: w.startDate,
          endDate: w.endDate,
          description: w.description,
        }),
    );

    const cvDocument = dto.cvFile
      ? new CvDocument({
          storagePath: dto.cvFile.path,
          originalFilename: dto.cvFile.originalname,
          mimeType: dto.cvFile.mimetype,
          fileSize: dto.cvFile.size,
        })
      : undefined;

    const candidate = new Candidate({
      firstName: dto.firstName,
      lastName: dto.lastName,
      email,
      phone: dto.phone,
      address: dto.address,
      educations,
      workExperiences,
      cvDocument,
    });

    const saved = await this.candidateRepo.save(candidate);
    return CandidateMapper.toResponseDTO(saved);
  }
}
