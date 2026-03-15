import { AppError } from './errors/CandidateErrors';

export interface WorkExperienceProps {
  id?: number;
  company: string;
  jobTitle: string;
  startDate: string | Date;
  endDate?: string | Date | null;
  description?: string | null;
}

export class WorkExperience {
  readonly id?: number;
  readonly company: string;
  readonly jobTitle: string;
  readonly startDate: Date;
  readonly endDate: Date | null;
  readonly description: string | null;

  constructor(props: WorkExperienceProps) {
    const start =
      props.startDate instanceof Date ? props.startDate : new Date(props.startDate);
    const end = props.endDate
      ? props.endDate instanceof Date
        ? props.endDate
        : new Date(props.endDate)
      : null;

    if (isNaN(start.getTime())) {
      throw new AppError(400, 'WorkExperience dates must be valid ISO date strings');
    }
    if (end != null) {
      if (isNaN(end.getTime())) {
        throw new AppError(400, 'WorkExperience dates must be valid ISO date strings');
      }
      if (end < start) {
        throw new AppError(400, 'WorkExperience endDate must be greater than or equal to startDate');
      }
    }

    this.id = props.id;
    this.company = props.company;
    this.jobTitle = props.jobTitle;
    this.startDate = start;
    this.endDate = end;
    this.description = props.description ?? null;
  }
}
