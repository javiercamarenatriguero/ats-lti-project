import { prisma } from '../prismaClient';
import { Candidate } from '../../domain/candidate/Candidate';
import { ICandidateRepository } from '../../domain/candidate/ICandidateRepository';
import { CandidatePrismaMapper } from './CandidatePrismaMapper';

export class PrismaCandidateRepository implements ICandidateRepository {
  async save(candidate: Candidate): Promise<Candidate> {
    const created = await prisma.candidate.create({
      data: {
        firstName: candidate.firstName,
        lastName: candidate.lastName,
        email: candidate.email.toString(),
        phone: candidate.phone ?? null,
        address: candidate.address ?? null,
        educations: {
          create: candidate.educations.map((e) => ({
            institution: e.institution,
            degree: e.degree,
            startYear: e.startYear,
            endYear: e.endYear ?? null,
          })),
        },
        workExperiences: {
          create: candidate.workExperiences.map((w) => ({
            company: w.company,
            jobTitle: w.jobTitle,
            startDate: w.startDate,
            endDate: w.endDate ?? null,
            description: w.description ?? null,
          })),
        },
        ...(candidate.cvDocument && {
          cvDocument: {
            create: {
              originalFilename: candidate.cvDocument.originalFilename,
              storagePath: candidate.cvDocument.storagePath,
              mimeType: candidate.cvDocument.mimeType,
              fileSize: candidate.cvDocument.fileSize,
            },
          },
        }),
      },
      include: {
        educations: true,
        workExperiences: true,
        cvDocument: true,
      },
    });

    return CandidatePrismaMapper.toDomain(created);
  }

  async findAll(): Promise<Candidate[]> {
    const rows = await prisma.candidate.findMany({
      include: { educations: true, workExperiences: true, cvDocument: true },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(CandidatePrismaMapper.toDomain);
  }

  async findById(id: number): Promise<Candidate | null> {
    const raw = await prisma.candidate.findUnique({
      where: { id },
      include: {
        educations: true,
        workExperiences: true,
        cvDocument: true,
      },
    });

    if (!raw) return null;
    return CandidatePrismaMapper.toDomain(raw);
  }

  async existsByEmail(email: string): Promise<boolean> {
    const candidate = await prisma.candidate.findUnique({ where: { email } });
    return candidate !== null;
  }
}
