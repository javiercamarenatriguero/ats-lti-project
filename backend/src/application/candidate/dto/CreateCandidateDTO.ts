export interface EducationDTO {
  institution: string;
  degree: string;
  startYear: number;
  endYear?: number | null;
}

export interface WorkExperienceDTO {
  company: string;
  jobTitle: string;
  startDate: string;
  endDate?: string | null;
  description?: string | null;
}

export interface CvFileDTO {
  path: string;
  originalname: string;
  mimetype: string;
  size: number;
}

export interface CreateCandidateDTO {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  educations?: EducationDTO[];
  workExperiences?: WorkExperienceDTO[];
  cvFile?: CvFileDTO;
}
