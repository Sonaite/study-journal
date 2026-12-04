import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import { useApp } from './AppContext';
import { useStudyTimer } from './StudyTimerContext';
import DashboardLayout from '../layouts/DashboardLayout';

vi.mock('./AppContext', () => ({
  useApp: vi.fn(),
}));

vi.mock('../components/Sidebar', () => ({ default: () => null }));
vi.mock('../components/Navbar', () => ({ default: () => null }));

function TimerControls() {
  const {
    disciplinaIdSelecionada,
    setDisciplinaIdSelecionada,
    isAtivo,
    setIsAtivo,
    segundos,
    metaSegundos,
    setMetaSegundos,
    alarmeTocou,
    iniciarCronometro
  } = useStudyTimer();

  return (
    <div>
      <output data-testid="seconds">{segundos}</output>
      <output data-testid="active">{String(isAtivo)}</output>
      <output data-testid="discipline">{disciplinaIdSelecionada}</output>
      <output data-testid="alarm">{String(alarmeTocou)}</output>
      <button onClick={() => setDisciplinaIdSelecionada('42')}>Select discipline</button>
      <button onClick={() => setMetaSegundos(2)}>Set goal</button>
      <button onClick={iniciarCronometro}>Start</button>
      <button onClick={() => setIsAtivo(false)}>Pause</button>
      <Link to="/app/other">Other screen</Link>
      <Link to="/app/registro">Study screen</Link>
      <output data-testid="goal">{metaSegundos}</output>
    </div>
  );
}

function renderLayout() {
  return render(
    <MemoryRouter initialEntries={['/app/registro']}>
      <Routes>
        <Route path="/app" element={<DashboardLayout />}>
          <Route path="registro" element={<TimerControls />} />
          <Route path="other" element={<TimerControls />} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}

describe('StudyTimerContext', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useApp.mockReturnValue({ user: { id: 7 } });
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('keeps elapsed time and session state across screens and stays paused when paused', () => {
    renderLayout();

    fireEvent.click(screen.getByRole('button', { name: 'Select discipline' }));
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    act(() => vi.advanceTimersByTime(2000));
    fireEvent.click(screen.getByRole('link', { name: 'Other screen' }));
    act(() => vi.advanceTimersByTime(2000));

    expect(screen.getByTestId('seconds').textContent).toBe('4');
    expect(screen.getByTestId('active').textContent).toBe('true');
    fireEvent.click(screen.getByRole('link', { name: 'Study screen' }));
    expect(screen.getByTestId('discipline').textContent).toBe('42');
    expect(screen.getByTestId('seconds').textContent).toBe('4');

    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    fireEvent.click(screen.getByRole('link', { name: 'Other screen' }));
    act(() => vi.advanceTimersByTime(3000));

    expect(screen.getByTestId('seconds').textContent).toBe('4');
    expect(screen.getByTestId('active').textContent).toBe('false');
    expect(screen.getByTestId('discipline').textContent).toBe('42');
  });

  it('stops at the goal and sounds the alarm while the study screen is unmounted', () => {
    renderLayout();

    fireEvent.click(screen.getByRole('button', { name: 'Set goal' }));
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    fireEvent.click(screen.getByRole('link', { name: 'Other screen' }));
    act(() => vi.advanceTimersByTime(2000));

    expect(screen.getByTestId('seconds').textContent).toBe('2');
    expect(screen.getByTestId('active').textContent).toBe('false');
    expect(screen.getByTestId('alarm').textContent).toBe('true');
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(2);
  });

  it('starts a clean timer when the authenticated account changes', () => {
    const { rerender } = renderLayout();

    fireEvent.click(screen.getByRole('button', { name: 'Select discipline' }));
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    act(() => vi.advanceTimersByTime(1000));

    useApp.mockReturnValue({ user: { id: 8 } });
    rerender(
      <MemoryRouter initialEntries={['/app/registro']}>
        <Routes>
          <Route path="/app" element={<DashboardLayout />}>
            <Route path="registro" element={<TimerControls />} />
            <Route path="other" element={<TimerControls />} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByTestId('seconds').textContent).toBe('0');
    expect(screen.getByTestId('active').textContent).toBe('false');
    expect(screen.getByTestId('discipline').textContent).toBe('');
  });
});
