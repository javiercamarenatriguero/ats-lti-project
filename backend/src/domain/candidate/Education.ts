import { AppError } from './errors/CandidateErrors';

export interface EducationProps {
  id?: number;
  institution: string;
  degree: string;
  startYear: number;
  endYear?: number | null;
}

export class Education {
  readonly id?: number;
  readonly institution: string;
  readonly degree: string;
  readonly startYear: number;
  readonly endYear: number | null;

  constructor(props: EducationProps) {
    if (props.endYear != null && props.endYear < props.startYear) {
      throw new AppError(400, 'Education endYear must be greater than or equal to startYear');
    }
    this.id = props.id;
    this.institution = props.institution;
    this.degree = props.degree;
    this.startYear = props.startYear;
    this.endYear = props.endYear ?? null;
  }
}
