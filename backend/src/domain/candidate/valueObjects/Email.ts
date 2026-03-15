import { AppError } from '../errors/CandidateErrors';

export class Email {
  private readonly value: string;
  private static readonly EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  constructor(email: string) {
    if (!email || !Email.EMAIL_REGEX.test(email)) {
      throw new AppError(400, 'A valid email address is required');
    }
    this.value = email.trim().toLowerCase();
  }

  toString(): string {
    return this.value;
  }

  equals(other: Email): boolean {
    return this.value === other.value;
  }
}
