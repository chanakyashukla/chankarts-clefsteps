/**
 * StudentIdentity — the standalone student identity step shown before an
 * assessment starts. It captures a display name for the report card and makes
 * the demo classification explicit (no unverified CMA identifiers are accepted).
 */

import { useState, type FormEvent } from 'react';
import type { LevelConfig } from '@/engines/questionEngine';

interface StudentIdentityProps {
  level: LevelConfig;
  clefName: string;
  defaultName: string;
  onStart: (name: string) => void;
  onExit: () => void;
}

/** Display names: letters (any script), digits, spaces and common name punctuation. */
const NAME_PATTERN = /^[\p{L}\p{M}\p{N}]+(?:[ '\-.][\p{L}\p{M}\p{N}]+)*$/u;
const NAME_MIN = 2;
const NAME_MAX = 80;

export function validateStudentName(raw: string): { ok: boolean; value: string; error?: string } {
  const value = raw.trim().replace(/\s+/g, ' ');
  if (value.length < NAME_MIN || value.length > NAME_MAX) {
    return {
      ok: false,
      value,
      error: `Please enter a name between ${NAME_MIN} and ${NAME_MAX} characters.`,
    };
  }
  if (!NAME_PATTERN.test(value)) {
    return {
      ok: false,
      value,
      error: 'Please use letters, digits, spaces, hyphens or apostrophes only.',
    };
  }
  return { ok: true, value };
}

export function StudentIdentity({
  level,
  clefName,
  defaultName,
  onStart,
  onExit,
}: StudentIdentityProps) {
  const [name, setName] = useState(defaultName);
  const [error, setError] = useState<string | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const result = validateStudentName(name);
    if (!result.ok) {
      setError(result.error ?? 'Please enter your name.');
      return;
    }
    setError(null);
    onStart(result.value);
  };

  return (
    <section className="card card-featured" aria-label="Student identity">
      <div className="pill-list" style={{ marginBottom: 'var(--sp-3)' }}>
        <span className="chip chip-accent">Demo Test</span>
        <span className="chip">
          {clefName} · Level {level.level}
        </span>
      </div>

      <h2 style={{ marginBottom: 'var(--sp-2)' }}>Who is taking this test?</h2>
      <p className="muted">
        Your name will appear on your Progress Report Card. This is a{' '}
        <strong>demo assessment</strong> for practice — it does not create or confirm a ChankArts
        Music Academy enrolment.
      </p>

      <form onSubmit={submit} noValidate>
        <label className="field-label" htmlFor="student-display-name">
          Student name (required)
        </label>
        <input
          id="student-display-name"
          className="input"
          type="text"
          value={name}
          maxLength={NAME_MAX}
          autoComplete="name"
          placeholder="e.g. Aarav Sharma"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'student-name-error' : 'student-name-hint'}
          onChange={(event) => {
            setName(event.target.value);
            if (error) setError(null);
          }}
        />
        {error ? (
          <p id="student-name-error" className="faint" style={{ color: 'var(--caution)', marginTop: 8 }}>
            {error}
          </p>
        ) : (
          <p id="student-name-hint" className="faint" style={{ marginTop: 8 }}>
            Use the name you would like printed on the report.
          </p>
        )}

        <div className="btn-row" style={{ marginTop: 'var(--sp-5)' }}>
          <button type="button" className="btn btn-ghost" onClick={onExit}>
            Back to journey
          </button>
          <button type="submit" className="btn btn-primary" style={{ marginLeft: 'auto' }}>
            Start Practice
          </button>
        </div>
      </form>
    </section>
  );
}
