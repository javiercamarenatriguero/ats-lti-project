import { Candidate } from '../../domain/candidate/Candidate';
import { Education } from '../../domain/candidate/Education';
import { WorkExperience } from '../../domain/candidate/WorkExperience';
import { CvDocument } from '../../domain/candidate/CvDocument';
import { CandidateResponseDTO } from './dto/CandidateResponseDTO';

export class CandidateMapper {
  static toResponseDTO(candidate: Candidate): CandidateResponseDTO {
    return {
      id: candidate.id!,
      firstName: candidate.firstName,
      lastName: candidate.lastName,
      email: candidate.email.toString(),
      phone: candidate.phone,
      address: candidate.address,
      educations: candidate.educations.map((e: Education) => ({
        id: e.id!,
        institution: e.institution,
        degree: e.degree,
        startYear: e.startYear,
        endYear: e.endYear,
      })),
      workExperiences: candidate.workExperiences.map((w: WorkExperience) => ({
        id: w.id!,
        company: w.company,
        jobTitle: w.jobTitle,
        startDate: w.startDate.toISOString(),
        endDate: w.endDate ? w.endDate.toISOString() : null,
        description: w.description,
      })),
      cvDocument: candidate.cvDocument
        ? {
            id: (candidate.cvDocument as CvDocument).id!,
            originalFilename: candidate.cvDocument.originalFilename,
            mimeType: candidate.cvDocument.mimeType,
            fileSize: candidate.cvDocument.fileSize,
            uploadedAt: candidate.cvDocument.uploadedAt?.toISOString() ?? '',
          }
        : null,
      createdAt: candidate.createdAt?.toISOString() ?? '',
      updatedAt: candidate.updatedAt?.toISOString() ?? '',
    };
  }
}
