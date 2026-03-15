import React from 'react';

interface AddCandidateButtonProps {
  onClick: () => void;
}

const AddCandidateButton: React.FC<AddCandidateButtonProps> = ({ onClick }) => (
  <button
    onClick={onClick}
    style={{
      padding: '10px 20px',
      backgroundColor: '#0366d6',
      color: '#fff',
      border: 'none',
      borderRadius: '6px',
      fontSize: '16px',
      cursor: 'pointer',
    }}
    aria-label="Add new candidate"
  >
    + Add Candidate
  </button>
);

export default AddCandidateButton;
