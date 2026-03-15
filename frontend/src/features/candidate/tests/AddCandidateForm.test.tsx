import '@testing-library/jest-dom';
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AddCandidateForm from '../components/AddCandidateForm';
import * as api from '../services/candidateApiService';

jest.mock('../services/candidateApiService');

const mockAddCandidate = api.addCandidate as jest.Mock;

const defaultProps = {
  onSuccess: jest.fn(),
  onCancel: jest.fn(),
};

describe('AddCandidateForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders required fields', () => {
    render(<AddCandidateForm {...defaultProps} />);
    expect(screen.getByLabelText(/first name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/last name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
  });

  it('shows validation errors when submitting empty required fields', async () => {
    render(<AddCandidateForm {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: /add candidate/i }));

    await waitFor(() => {
      expect(screen.getByText(/first name is required/i)).toBeInTheDocument();
      expect(screen.getByText(/last name is required/i)).toBeInTheDocument();
      expect(screen.getByText(/email is required/i)).toBeInTheDocument();
    });
  });

  it('shows email format validation error', async () => {
    render(<AddCandidateForm {...defaultProps} />);
    await userEvent.type(screen.getByLabelText(/first name/i), 'Juan');
    await userEvent.type(screen.getByLabelText(/last name/i), 'Pérez');
    await userEvent.type(screen.getByLabelText(/email/i), 'not-an-email');
    fireEvent.click(screen.getByRole('button', { name: /add candidate/i }));

    await waitFor(() => {
      expect(screen.getByText(/valid email/i)).toBeInTheDocument();
    });
  });

  it('submits successfully and shows confirmation message', async () => {
    mockAddCandidate.mockResolvedValue({ id: 1, firstName: 'Juan', email: 'juan@example.com' });

    render(<AddCandidateForm {...defaultProps} />);
    await userEvent.type(screen.getByLabelText(/first name/i), 'Juan');
    await userEvent.type(screen.getByLabelText(/last name/i), 'Pérez');
    await userEvent.type(screen.getByLabelText(/email/i), 'juan@example.com');
    fireEvent.click(screen.getByRole('button', { name: /add candidate/i }));

    await waitFor(() => {
      expect(screen.getByText(/added successfully/i)).toBeInTheDocument();
    });
  });

  it('shows error banner when API call fails', async () => {
    mockAddCandidate.mockRejectedValue(new Error('A candidate with this email address already exists'));

    render(<AddCandidateForm {...defaultProps} />);
    await userEvent.type(screen.getByLabelText(/first name/i), 'Juan');
    await userEvent.type(screen.getByLabelText(/last name/i), 'Pérez');
    await userEvent.type(screen.getByLabelText(/email/i), 'juan@example.com');
    fireEvent.click(screen.getByRole('button', { name: /add candidate/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/already exists/i);
    });
  });

  it('calls onCancel when Cancel button is clicked', () => {
    render(<AddCandidateForm {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: /cancel/i }));
    expect(defaultProps.onCancel).toHaveBeenCalledTimes(1);
  });

  it('can add and remove an education entry', async () => {
    render(<AddCandidateForm {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: /add education/i }));

    expect(screen.getByPlaceholderText(/university of madrid/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /remove/i }));
    expect(screen.queryByPlaceholderText(/university of madrid/i)).not.toBeInTheDocument();
  });
});
