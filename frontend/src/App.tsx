import React, { useState, useRef, useEffect } from 'react';
import './App.css';
import AddCandidateButton from './features/candidate/components/AddCandidateButton';
import AddCandidateForm from './features/candidate/components/AddCandidateForm';

function App() {
  const [showForm, setShowForm] = useState(false);
  const formRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (showForm) {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [showForm]);

  return (
    <div className="App">
      <header className="App-header">
        <h1>LTI Talent Tracking System</h1>
        {!showForm && (
          <AddCandidateButton onClick={() => setShowForm(true)} />
        )}
      </header>

      {showForm && (
        <main ref={formRef} style={{ padding: '24px' }}>
          <AddCandidateForm
            onSuccess={() => setShowForm(false)}
            onCancel={() => setShowForm(false)}
          />
        </main>
      )}
    </div>
  );
}

export default App;

