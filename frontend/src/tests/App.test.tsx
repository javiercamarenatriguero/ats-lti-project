import '@testing-library/jest-dom';
import React from 'react';
import { render, screen } from '@testing-library/react';
import App from '../App';

test('renders Add Candidate button', () => {
  render(<App />);
  const btn = screen.getByRole('button', { name: /add new candidate/i });
  expect(btn).toBeInTheDocument();
});
