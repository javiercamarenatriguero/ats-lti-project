import { AppError } from './errors/CandidateErrors';
import { Email } from './valueObjects/Email';
import { Education } from './Education';
import { WorkExperience } from './WorkExperience';
import { CvDocument } from './CvDocument';

export interface CandidateProps {
  id?: number;
  firstName: string;
  lastName: string;
  email: Email;
  phone?: string | null;
  address?: string | null;
  educations: Education[];
  workExperiences: WorkExperience[];
  cvDocument?: CvDocument | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Candidate {
  readonly id?: number;
  readonly firstName: string;
  readonly lastName: string;
  readonly email: Email;
  readonly phone: string | null;
  readonly address: string | null;
  readonly educations: Education[];
  readonly workExperiences: WorkExperience[];
  readonly cvDocument: CvDocument | null;
  readonly createdAt?: Date;
  readonly updatedAt?: Date;

  constructor(props: CandidateProps) {
    if (!props.firstName || props.firstName.trim() === '') {
      throw new AppError(400, 'firstName is required');
    }
    if (!props.lastName || props.lastName.trim() === '') {
      throw new AppError(400, 'lastName is required');
    }
    this.id = props.id;
    this.firstName = props.firstName.trim();
    this.lastName = props.lastName.trim();
    this.email = props.email;
    this.phone = props.phone?.trim() || null;
    this.address = props.address?.trim() || null;
    this.educations = props.educations;
    this.workExperiences = props.workExperiences;
    this.cvDocument = props.cvDocument ?? null;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }
}
