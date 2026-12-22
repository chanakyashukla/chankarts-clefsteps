import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AssessmentRunner } from '@/components/assessment/AssessmentRunner';
import { StudentIdentity } from '@/components/assessment/StudentIdentity';
import { getClef } from '@/data/clefs/clefs';
import { getLevel } from '@/data/levels/levels';
import type { ClefId } from '@/engines/noteEngine';
import { useApp } from '@/state/AppContext';
import { usePageTitle } from '@/hooks/usePageTitle';

const VALID_CLEFS: ClefId[] = ['treble', 'bass', 'alto'];

export function AssessmentPage() {
  const { clefId, level } = useParams<{ clefId: string; level: string }>();
  const navigate = useNavigate();
  const { recordAttempt, setLastClefId, setStudentName, settings } = useApp();
  const [phase, setPhase] = useState<'identity' | 'assessment'>('identity');

  const safeClefId = VALID_CLEFS.includes(clefId as ClefId) ? (clefId as ClefId) : 'treble';
  const levelNumber = Math.min(5, Math.max(1, Number.parseInt(level ?? '1', 10) || 1));

  const clef = getClef(safeClefId);
  const levelConfig = getLevel(safeClefId, levelNumber);

  usePageTitle(`${clef.name} · Level ${levelNumber}`);

  useEffect(() => {
    setLastClefId(safeClefId);
  }, [safeClefId, setLastClefId]);

  return (
    <main className="page">
      <div className="container-narrow">
        {phase === 'identity' ? (
          <StudentIdentity
            level={levelConfig}
            clefName={clef.name}
            defaultName={settings.studentName}
            onStart={(name) => {
              setStudentName(name);
              setPhase('assessment');
            }}
            onExit={() => navigate(`/journey/${safeClefId}`)}
          />
        ) : (
          <AssessmentRunner
            level={levelConfig}
            clef={clef}
            onCompleted={(result) => {
              recordAttempt({ ...result, studentName: settings.studentName || undefined });
              navigate(`/progress/${result.id}`);
            }}
            onExit={() => navigate(`/journey/${safeClefId}`)}
          />
        )}
      </div>
    </main>
  );
}
