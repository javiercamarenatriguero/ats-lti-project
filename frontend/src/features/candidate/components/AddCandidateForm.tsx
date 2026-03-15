import React, { useState } from 'react';
import { useForm, useFieldArray, SubmitHandler } from 'react-hook-form';
import { addCandidate, CreateCandidatePayload } from '../services/candidateApiService';
import './AddCandidateForm.css';

interface FormValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  educations: {
    institution: string;
    degree: string;
    startYear: string;
    endYear: string;
  }[];
  workExperiences: {
    company: string;
    jobTitle: string;
    startDate: string;
    endDate: string;
    description: string;
  }[];
  cv?: FileList;
}

interface AddCandidateFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

const AddCandidateForm: React.FC<AddCandidateFormProps> = ({ onSuccess, onCancel }) => {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      educations: [],
      workExperiences: [],
    },
  });

  const {
    fields: educationFields,
    append: appendEducation,
    remove: removeEducation,
  } = useFieldArray({ control, name: 'educations' });

  const {
    fields: workFields,
    append: appendWork,
    remove: removeWork,
  } = useFieldArray({ control, name: 'workExperiences' });

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const payload: CreateCandidatePayload = {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone || undefined,
        address: data.address || undefined,
        educations: data.educations.map((e) => ({
          institution: e.institution,
          degree: e.degree,
          startYear: parseInt(e.startYear, 10),
          endYear: e.endYear ? parseInt(e.endYear, 10) : undefined,
        })),
        workExperiences: data.workExperiences.map((w) => ({
          company: w.company,
          jobTitle: w.jobTitle,
          startDate: w.startDate,
          endDate: w.endDate || undefined,
          description: w.description || undefined,
        })),
        cv: data.cv && data.cv.length > 0 ? data.cv[0] : undefined,
      };

      await addCandidate(payload);
      setSuccessMessage('Candidate added successfully!');
      setTimeout(onSuccess, 1500);
    } catch (err: any) {
      setSubmitError(err.message ?? 'An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (successMessage) {
    return (
      <div className="acf-success" role="alert">
        <span>✓</span> {successMessage}
      </div>
    );
  }

  return (
    <form className="acf-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <h2 className="acf-title">Add New Candidate</h2>

      {submitError && (
        <div className="acf-error-banner" role="alert">
          {submitError}
        </div>
      )}

      {/* Basic info */}
      <fieldset className="acf-section">
        <legend>Personal Information</legend>

        <div className="acf-field">
          <label htmlFor="firstName">First Name *</label>
          <input
            id="firstName"
            {...register('firstName', { required: 'First name is required' })}
            aria-invalid={!!errors.firstName}
          />
          {errors.firstName && <span className="acf-field-error">{errors.firstName.message}</span>}
        </div>

        <div className="acf-field">
          <label htmlFor="lastName">Last Name *</label>
          <input
            id="lastName"
            {...register('lastName', { required: 'Last name is required' })}
            aria-invalid={!!errors.lastName}
          />
          {errors.lastName && <span className="acf-field-error">{errors.lastName.message}</span>}
        </div>

        <div className="acf-field">
          <label htmlFor="email">Email *</label>
          <input
            id="email"
            type="email"
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' },
            })}
            aria-invalid={!!errors.email}
          />
          {errors.email && <span className="acf-field-error">{errors.email.message}</span>}
        </div>

        <div className="acf-field">
          <label htmlFor="phone">Phone</label>
          <input id="phone" type="tel" {...register('phone')} />
        </div>

        <div className="acf-field">
          <label htmlFor="address">Address</label>
          <input id="address" {...register('address')} />
        </div>
      </fieldset>

      {/* Education */}
      <fieldset className="acf-section">
        <legend>Education</legend>
        {educationFields.map((field, index) => (
          <div key={field.id} className="acf-repeated-item">
            <div className="acf-field">
              <label>Institution *</label>
              <input
                {...register(`educations.${index}.institution`, { required: 'Institution is required' })}
                placeholder="e.g. University of Madrid"
              />
              {errors.educations?.[index]?.institution && (
                <span className="acf-field-error">{errors.educations[index]!.institution?.message}</span>
              )}
            </div>
            <div className="acf-field">
              <label>Degree *</label>
              <input
                {...register(`educations.${index}.degree`, { required: 'Degree is required' })}
                placeholder="e.g. Computer Science"
              />
              {errors.educations?.[index]?.degree && (
                <span className="acf-field-error">{errors.educations[index]!.degree?.message}</span>
              )}
            </div>
            <div className="acf-field-row">
              <div className="acf-field">
                <label>Start Year *</label>
                <input
                  type="number"
                  {...register(`educations.${index}.startYear`, { required: 'Start year is required' })}
                  placeholder="2018"
                />
              </div>
              <div className="acf-field">
                <label>End Year</label>
                <input type="number" {...register(`educations.${index}.endYear`)} placeholder="2022" />
              </div>
            </div>
            <button type="button" className="acf-remove-btn" onClick={() => removeEducation(index)}>
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          className="acf-add-btn"
          onClick={() => appendEducation({ institution: '', degree: '', startYear: '', endYear: '' })}
        >
          + Add Education
        </button>
      </fieldset>

      {/* Work Experience */}
      <fieldset className="acf-section">
        <legend>Work Experience</legend>
        {workFields.map((field, index) => (
          <div key={field.id} className="acf-repeated-item">
            <div className="acf-field">
              <label>Company *</label>
              <input
                {...register(`workExperiences.${index}.company`, { required: 'Company is required' })}
                placeholder="e.g. Accenture"
              />
              {errors.workExperiences?.[index]?.company && (
                <span className="acf-field-error">{errors.workExperiences[index]!.company?.message}</span>
              )}
            </div>
            <div className="acf-field">
              <label>Job Title *</label>
              <input
                {...register(`workExperiences.${index}.jobTitle`, { required: 'Job title is required' })}
                placeholder="e.g. Software Engineer"
              />
              {errors.workExperiences?.[index]?.jobTitle && (
                <span className="acf-field-error">{errors.workExperiences[index]!.jobTitle?.message}</span>
              )}
            </div>
            <div className="acf-field-row">
              <div className="acf-field">
                <label>Start Date *</label>
                <input
                  type="date"
                  {...register(`workExperiences.${index}.startDate`, { required: 'Start date is required' })}
                />
              </div>
              <div className="acf-field">
                <label>End Date</label>
                <input type="date" {...register(`workExperiences.${index}.endDate`)} />
              </div>
            </div>
            <div className="acf-field">
              <label>Description</label>
              <textarea {...register(`workExperiences.${index}.description`)} rows={2} />
            </div>
            <button type="button" className="acf-remove-btn" onClick={() => removeWork(index)}>
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          className="acf-add-btn"
          onClick={() =>
            appendWork({ company: '', jobTitle: '', startDate: '', endDate: '', description: '' })
          }
        >
          + Add Work Experience
        </button>
      </fieldset>

      {/* CV Upload */}
      <fieldset className="acf-section">
        <legend>CV Document</legend>
        <div className="acf-field">
          <label htmlFor="cv">Upload CV (PDF or DOCX, max 10 MB)</label>
          <input
            id="cv"
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            {...register('cv')}
          />
        </div>
      </fieldset>

      <div className="acf-actions">
        <button type="button" className="acf-cancel-btn" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </button>
        <button type="submit" className="acf-submit-btn" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : 'Add Candidate'}
        </button>
      </div>
    </form>
  );
};

export default AddCandidateForm;
