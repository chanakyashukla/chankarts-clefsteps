import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ThemePicker } from '@/components/themes/ThemePicker';
import { AUDIO_TRACKS, audioService } from '@/services/audio';
import { useApp } from '@/state/AppContext';
import { usePageTitle } from '@/hooks/usePageTitle';

export function Settings() {
  usePageTitle('Theme Settings');
  const { settings, setStudentName, setAudioPref, resetProgress, attempts } = useApp();
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [playing, setPlaying] = useState(false);

  const hasScore = AUDIO_TRACKS.length > 0;

  return (
    <main className="page">
      <div className="container-narrow">
        <p className="eyebrow">Settings</p>
        <h1>Theme &amp; preferences</h1>
        <p className="lede">
          Your theme, name and audio preferences are remembered on this device for your next visit.
        </p>

        <section className="section">
          <h2>Choose your theme</h2>
          <p className="muted">
            Themes apply everywhere — navigation, journeys, assessments, Progress Snapshots and
            report cards. Musical notation always keeps its high-contrast engraving inks so notes
            stay perfectly readable.
          </p>
          <ThemePicker />
        </section>

        <section className="section">
          <div className="card">
            <h2>Student name</h2>
            <p className="muted">
              This is the display name printed on your report cards. You will also be asked for it
              before each practice assessment. It does not create or verify a ChankArts Music
              Academy account.
            </p>
            <label className="field-label" htmlFor="student-name">
              Name on report card
            </label>
            <input
              id="student-name"
              className="input"
              type="text"
              value={settings.studentName}
              maxLength={60}
              placeholder="e.g. Ananya Sharma"
              onChange={(event) => setStudentName(event.target.value)}
            />
          </div>
        </section>

        <section className="section">
          <div className="card">
            <h2>Background music</h2>
            <p className="muted">
              {hasScore
                ? 'The original ChankArts score, composed for this app.'
                : 'The original background score for this app is being composed by the founder and will appear here. The controls below are ready and will be remembered.'}
            </p>

            <div className="stack-4" style={{ marginTop: 'var(--sp-4)' }}>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={!settings.audio.muted}
                  onChange={(event) => {
                    const unmuted = event.target.checked;
                    setAudioPref({ muted: !unmuted });
                    audioService.setMuted(!unmuted);
                    if (unmuted) void audioService.play();
                    else audioService.pause();
                    setPlaying(unmuted && hasScore);
                  }}
                />
                <span>Music on</span>
              </label>

              <div>
                <label className="field-label" htmlFor="volume">
                  Volume — {Math.round(settings.audio.volume * 100)}%
                </label>
                <input
                  id="volume"
                  className="range"
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(settings.audio.volume * 100)}
                  onChange={(event) => {
                    const volume = Number(event.target.value) / 100;
                    setAudioPref({ volume });
                    audioService.setVolume(volume);
                  }}
                />
              </div>

              {hasScore && (
                <div className="btn-row">
                  <button
                    type="button"
                    className="btn btn-surface btn-sm"
                    onClick={async () => {
                      if (playing) {
                        audioService.pause();
                        setPlaying(false);
                      } else {
                        await audioService.play();
                        setPlaying(true);
                      }
                    }}
                  >
                    {playing ? 'Pause music' : 'Play music'}
                  </button>
                </div>
              )}
            </div>

            <p className="faint" style={{ marginTop: 'var(--sp-4)', marginBottom: 0 }}>
              Music never starts on its own — browsers require a tap or key press first. Audio is
              kept completely separate from the assessment engine.
            </p>
          </div>
        </section>

        <section className="section">
          <div className="card">
            <h2>Demo mode &amp; data</h2>
            <p className="muted">
              ClefSteps currently runs in <strong>demo mode</strong>: every standalone assessment is
              a practice preview, clearly labelled <strong>DEMO TEST</strong> on the Progress
              Snapshot and on every exported report. A display name personalises the report card but
              does not imply ChankArts Music Academy enrolment.
            </p>
            <p className="muted" style={{ marginBottom: 0 }}>
              Demo assessments are stored on this device under their own data namespace, completely
              separate from future CMA student records. Demo practice access is currently unlimited
              and configurable (question counts per level), pending product-owner approval for any
              numerical limits.
            </p>
          </div>
        </section>

        <section className="section">
          <div className="card">
            <h2>Your learning data</h2>
            <p className="muted">
              Progress is stored privately in this browser — {attempts.length}{' '}
              {attempts.length === 1 ? 'attempt' : 'attempts'} saved. No account is needed, and
              nothing is uploaded anywhere.
            </p>
            <div className="btn-row">
              <Link to="/progress" className="btn btn-surface">
                Review my progress
              </Link>
              {confirmingReset ? (
                <>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setConfirmingReset(false)}
                  >
                    Keep my progress
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
                    onClick={() => {
                      resetProgress();
                      setConfirmingReset(false);
                    }}
                  >
                    Yes, clear all attempts
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setConfirmingReset(true)}
                >
                  Reset progress
                </button>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
