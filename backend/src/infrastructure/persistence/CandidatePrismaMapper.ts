import {
  Candidate as PrismaCandidate,
  Education as PrismaEducation,
  WorkExperience as PrismaWorkExperience,
  CvDocument as PrismaCvDocument,
} from '@prisma/client';
import { Candidate } from '../../domain/candidate/Candidate';
import { Education } from '../../domain/candidate/Education';
import { WorkExperience } from '../../domain/candidate/WorkExperience';
import { CvDocument } from '../../domain/candidate/CvDocument';
import { Email } from '../../domain/candidate/valueObjects/Email';

type PrismaCandidateWithRelations = PrismaCandidate & {
  educations: PrismaEducation[];
  workExperiences: PrismaWorkExperience[];
  cvDocument: PrismaCvDocument | null;
};

export class CandidatePrismaMapper {
  static toDomain(raw: PrismaCandidateWithRelations): Candidate {
    return new Candidate({
      id: raw.id,
      firstName: raw.firstName,
      lastName: raw.lastName,
      email: new Email(raw.email),
      phone: raw.phone,
      address: raw.address,
      educations: raw.educations.map(
        (e) =>
          new Education({
            id: e.id,
            institution: e.institution,
            degree: e.degree,
            startYear: e.startYear,
            endYear: e.endYear,
          }),
      ),
      workExperiences: raw.workExperiences.map(
        (w) =>
          new WorkExperience({
            id: w.id,
            company: w.company,
            jobTitle: w.jobTitle,
            startDate: w.startDate,
            endDate: w.endDate,
            description: w.description,
          }),
      ),
      cvDocument: raw.cvDocument
        ? new CvDocument({
            id: raw.cvDocument.id,
            storagePath: raw.cvDocument.storagePath,
            originalFilename: raw.cvDocument.originalFilename,
            mimeType: raw.cvDocument.mimeType,
            fileSize: raw.cvDocument.fileSize,
            uploadedAt: raw.cvDocument.uploadedAt,
          })
        : null,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });
  }
}
