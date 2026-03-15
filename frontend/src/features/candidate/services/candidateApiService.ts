const API_BASE = process.env.REACT_APP_API_URL ?? 'http://localhost:3010';

export interface EducationInput {
  institution: string;
  degree: string;
  startYear: number;
  endYear?: number;
}

export interface WorkExperienceInput {
  company: string;
  jobTitle: string;
  startDate: string;
  endDate?: string;
  description?: string;
}

export interface CreateCandidatePayload {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  educations?: EducationInput[];
  workExperiences?: WorkExperienceInput[];
  cv?: File;
}

export interface CandidateResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  address: string | null;
  educations: EducationInput[];
  workExperiences: WorkExperienceInput[];
  cvDocument: {
    id: number;
    originalFilename: string;
    mimeType: string;
    fileSize: number;
    uploadedAt: string;
  } | null;
  createdAt: string;
}

export async function addCandidate(payload: CreateCandidatePayload): Promise<CandidateResponse> {
  const form = new FormData();
  form.append('firstName', payload.firstName);
  form.append('lastName', payload.lastName);
  form.append('email', payload.email);
  if (payload.phone) form.append('phone', payload.phone);
  if (payload.address) form.append('address', payload.address);
  form.append('educations', JSON.stringify(payload.educations ?? []));
  form.append('workExperiences', JSON.stringify(payload.workExperiences ?? []));
  if (payload.cv) form.append('cv', payload.cv);

  const response = await fetch(`${API_BASE}/api/candidates`, {
    method: 'POST',
    body: form,
  });

  const data = await response.json();

  if (!response.ok) {
    const message = data?.error ?? `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data as CandidateResponse;
}
