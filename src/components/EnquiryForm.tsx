import { useState, type FormEvent } from 'react';
import { Sparkles } from 'lucide-react';
import {
  BRAND_NAME,
  PHOTOGRAPHY_REASONS,
  SAMPLE_ENQUIRY,
  SERVICE_NAME,
} from '../config/studio';
import type { PhotographyReason } from '../types/booking';

interface EnquiryFormProps {
  onSubmit: (values: {
    name: string;
    reason: PhotographyReason;
    optionalNote: string;
  }) => void;
}

export function EnquiryForm({ onSubmit }: EnquiryFormProps) {
  const [name, setName] = useState('');
  const [reason, setReason] = useState<PhotographyReason>(PHOTOGRAPHY_REASONS[0]);
  const [optionalNote, setOptionalNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleUseSample = () => {
    setName(SAMPLE_ENQUIRY.name);
    setReason(SAMPLE_ENQUIRY.reason);
    setOptionalNote(SAMPLE_ENQUIRY.optionalNote);
    setError(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name to submit an enquiry.');
      return;
    }
    setError(null);
    onSubmit({ name: name.trim(), reason, optionalNote: optionalNote.trim() });
  };

  return (
    <section className="card" aria-labelledby="enquiry-heading">
      <div className="card-header">
        <span className="badge badge-accent">{SERVICE_NAME}</span>
        <h2 id="enquiry-heading" className="card-title" style={{ marginTop: '0.75rem' }}>
          Tell {BRAND_NAME} about your session
        </h2>
        <p className="card-subtitle">
          Share a few quick details to receive your follow-up message and view available session times.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="customer-name" className="form-label">
            Your name
          </label>
          <input
            id="customer-name"
            name="name"
            type="text"
            className="input"
            placeholder="e.g. Sarah"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="session-reason" className="form-label">
            What is this photography session for?
          </label>
          <select
            id="session-reason"
            name="reason"
            className="select"
            value={reason}
            onChange={(e) => setReason(e.target.value as PhotographyReason)}
          >
            {PHOTOGRAPHY_REASONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="optional-note" className="form-label">
            Anything specific you have in mind? (optional)
          </label>
          <textarea
            id="optional-note"
            name="optionalNote"
            className="textarea"
            rows={3}
            placeholder="e.g. Looking for natural lighting and a relaxed backdrop."
            value={optionalNote}
            onChange={(e) => setOptionalNote(e.target.value)}
          />
          <span className="form-hint">
            Demo note: Sample data is fictional and used only to demonstrate the follow-up flow.
          </span>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <div className="actions-row">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleUseSample}
          >
            <Sparkles size={16} aria-hidden="true" />
            Use Sample Enquiry
          </button>

          <button type="submit" className="btn btn-primary">
            Submit Enquiry
          </button>
        </div>
      </form>
    </section>
  );
}
