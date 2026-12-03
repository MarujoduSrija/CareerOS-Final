// @vitest-environment jsdom

import {useState} from 'react';
import {fireEvent, render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it, vi} from 'vitest';
import {StudentProfileModal} from '../../src/components/StudentProfileModal';
import {createEmptyStudentProfile} from '../../src/data/careerOsArchitecture';
import type {StudentCareerProfile} from '../../src/types/careerSimulation';

function ModalHarness({
  initialProfile = createEmptyStudentProfile(),
  onConfirm = vi.fn(),
  onClose = vi.fn(),
}: {
  initialProfile?: StudentCareerProfile;
  onConfirm?: (saved: StudentCareerProfile) => void;
  onClose?: () => void;
}) {
  const [profile, setProfile] = useState<StudentCareerProfile>(initialProfile);
  return (
    <StudentProfileModal
      isOpen={true}
      targetCareerRole="Systems Engineer"
      targetCareerAccent="blue"
      profile={profile}
      isFirstConfirmation={true}
      onChangeProfile={setProfile}
      onClose={onClose}
      onConfirmAndLaunch={() => onConfirm(profile)}
    />
  );
}

describe('StudentProfileModal UI tests', () => {
  it('validates empty profile submissions and blocks launch with accessible alert', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<ModalHarness onConfirm={onConfirm} />);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', {name: /LAUNCH AI SIMULATION/i}));

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent(/Please select at least one skill or interest/i);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('rejects overly long career goals exceeding 260 characters', async () => {
    const onConfirm = vi.fn();
    render(<ModalHarness onConfirm={onConfirm} />);

    const goalInput = screen.getByLabelText(/CAREER GOAL/i);
    fireEvent.change(goalInput, {target: {value: 'a'.repeat(261)}});

    fireEvent.click(screen.getByRole('button', {name: /LAUNCH AI SIMULATION/i}));
    expect(screen.getByRole('alert')).toHaveTextContent(/260 characters or fewer/i);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('allows selecting education stage, level, hours, skills, interests, and submits valid profile', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<ModalHarness onConfirm={onConfirm} />);

    await user.type(screen.getByLabelText(/NAME OR HANDLE/i), 'Maya');
    await user.click(screen.getByRole('button', {name: 'Intermediate'}));
    await user.click(screen.getByRole('button', {name: '10+ hrs'}));
    await user.click(screen.getByRole('button', {name: 'Python'}));
    await user.type(screen.getByLabelText(/Additional skills/i), 'SQL, Docker');
    await user.click(screen.getByRole('button', {name: 'Building backend systems'}));
    await user.type(screen.getByLabelText(/CAREER GOAL/i), 'Prepare for backend internships');

    await user.click(screen.getByRole('button', {name: /LAUNCH AI SIMULATION/i}));

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(onConfirm).toHaveBeenCalledTimes(1);
    const saved = onConfirm.mock.calls[0][0] as StudentCareerProfile;
    expect(saved.studentName).toBe('Maya');
    expect(saved.level).toBe('Intermediate');
    expect(saved.weeklyHours).toBe('10+ hrs');
    expect(saved.skills).toContain('Python');
    expect(saved.customSkillsText).toBe('SQL, Docker');
    expect(saved.interests).toContain('Building backend systems');
    expect(saved.careerGoal).toBe('Prepare for backend internships');
  });

  it('keeps input focus stable across keystrokes even when parent passes an inline onClose handler', async () => {
    const user = userEvent.setup();
    function InlineCloseParent() {
      const [profile, setProfile] = useState<StudentCareerProfile>(createEmptyStudentProfile());
      return (
        <StudentProfileModal
          isOpen={true}
          targetCareerRole="Data Analyst"
          targetCareerAccent="cyan"
          profile={profile}
          isFirstConfirmation={false}
          onChangeProfile={setProfile}
          onClose={() => {}}
          onConfirmAndLaunch={() => {}}
        />
      );
    }

    render(<InlineCloseParent />);
    const nameInput = screen.getByLabelText(/NAME OR HANDLE/i) as HTMLInputElement;
    const customSkills = screen.getByLabelText(/Additional skills/i) as HTMLInputElement;

    await user.type(nameInput, 'Aarav');
    await user.type(customSkills, 'dbt, SQL');

    expect(nameInput.value).toBe('Aarav');
    expect(customSkills.value).toBe('dbt, SQL');
    expect(document.activeElement).toBe(customSkills);
  });

  it('closes dialog cleanly when pressing Escape', async () => {
    const onClose = vi.fn();
    render(<ModalHarness onClose={onClose} />);
    fireEvent.keyDown(window, {key: 'Escape'});
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
