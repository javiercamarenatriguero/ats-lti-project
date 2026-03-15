export interface EducationResponseDTO {
  id: number;
  institution: string;
  degree: string;
  startYear: number;
  endYear: number | null;
}

export interface WorkExperienceResponseDTO {
  id: number;
  company: string;
  jobTitle: string;
  startDate: string;
  endDate: string | null;
  description: string | null;
}

export interface CvDocumentResponseDTO {
  id: number;
  originalFilename: string;
  mimeType: string;
  fileSize: number;
  uploadedAt: string;
}

export interface CandidateResponseDTO {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  address: string | null;
  educations: EducationResponseDTO[];
  workExperiences: WorkExperienceResponseDTO[];
  cvDocument: CvDocumentResponseDTO | null;
  createdAt: string;
  updatedAt: string;
}
