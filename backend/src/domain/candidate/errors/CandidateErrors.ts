export class AppError extends Error {
  constructor(public readonly statusCode: number, message: string) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
    this.name = 'AppError';
  }
}

export class DuplicateEmailError extends AppError {
  constructor() {
    super(409, 'A candidate with this email address already exists');
    Object.setPrototypeOf(this, new.target.prototype);
    this.name = 'DuplicateEmailError';
  }
}

export class CandidateNotFoundError extends AppError {
  constructor(id: number) {
    super(404, `Candidate with id ${id} not found`);
    Object.setPrototypeOf(this, new.target.prototype);
    this.name = 'CandidateNotFoundError';
  }
}
