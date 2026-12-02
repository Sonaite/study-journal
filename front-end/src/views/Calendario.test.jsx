import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useApp } from '../context/AppContext';
import { estudoService } from '../services/estudoService';
import { habitoService } from '../services/habitoService';
import Calendario from './Calendario';

vi.mock('../context/AppContext', () => ({
  useApp: vi.fn(),
}));

vi.mock('../services/estudoService', () => ({
  estudoService: {
    listarPorUsuario: vi.fn(),
  },
}));

vi.mock('../services/habitoService', () => ({
  habitoService: {
    listarPorUsuario: vi.fn(),
  },
}));

const estudos = [
  {
    id: 12,
    data: '2026-11-22',
    disciplinaNome: 'Física',
    tempoEstudado: 5400,
  },
  {
    id: 13,
    data: '2026-11-22T13:00:00',
    disciplinaNome: 'Química',
    tempoEstudado: 1500,
  },
  {
    id: 14,
    data: '2026-11-23',
    disciplinaNome: 'Matemática',
    tempoEstudado: 3600,
  },
  {
    id: 15,
    data: '2026-10-25',
    disciplinaNome: 'História',
    tempoEstudado: 1800,
  },
];

const habitos = [
  {
    id: 1,
    nome: 'Leitura',
    registros: [
      { data: '2026-11-22' },
      { data: '2026-11-22T08:30:00' },
    ],
  },
  {
    id: 2,
    nome: 'Exercícios',
    registros: [{ data: '2026-11-22' }],
  },
  {
    id: 3,
    nome: 'Meditação',
    registros: [{ data: '2026-11-23' }],
  },
  {
    id: 4,
    nome: 'Corrida',
    registros: [{ data: '2026-10-25' }],
  },
];

function getDayCell(day) {
  const dayLabel = screen.getByText(String(day), { selector: 'span' });
  const cell = dayLabel.closest('.h-28');
  if (!cell) {
    throw new Error(`Não foi possível localizar a célula do dia ${day}.`);
  }
  return cell;
}

async function renderCalendar() {
  const user = userEvent.setup();
  const result = render(<Calendario />);

  await act(async () => {
    await Promise.resolve();
  });

  return { ...result, user };
}

describe('Calendario', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 10, 15, 12));
    vi.clearAllMocks();
    useApp.mockReturnValue({ user: { id: 7 } });
    estudoService.listarPorUsuario.mockResolvedValue(estudos);
    habitoService.listarPorUsuario.mockResolvedValue(habitos);
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('shows study sessions and completed habits on their matching days', async () => {
    await renderCalendar();

    expect(estudoService.listarPorUsuario).toHaveBeenCalledWith(7);
    expect(habitoService.listarPorUsuario).toHaveBeenCalledWith(7);

    const dia22 = within(getDayCell(22));
    expect(dia22.getByText('Física (1h 30m)')).toBeTruthy();
    expect(dia22.getByText('Química (25m)')).toBeTruthy();
    expect(dia22.getByText('Leitura')).toBeTruthy();
    expect(dia22.getByText('Exercícios')).toBeTruthy();
    expect(dia22.getByTitle('2 hábito(s) cumprido(s)')).toBeTruthy();

    const dia23 = within(getDayCell(23));
    expect(dia23.getByText('Matemática (1h)')).toBeTruthy();
    expect(dia23.getByText('Meditação')).toBeTruthy();
    expect(dia23.queryByText('Física (1h 30m)')).toBeNull();
  });

  it('leaves days without activities empty and styled as inactive', async () => {
    await renderCalendar();

    const dia24 = getDayCell(24);
    expect(dia24.textContent.trim()).toBe('24');
    expect(dia24.className).toContain('bg-gray-50/50');
    expect(dia24.querySelector('[title]')).toBeNull();
  });

  it('navigates to adjacent months and across the end of the year', async () => {
    const { user } = await renderCalendar();
    const [previousMonth, nextMonth] = screen.getAllByRole('button');

    expect(screen.getByRole('heading', { name: /novembro de 2026/i })).toBeTruthy();

    await user.click(previousMonth);
    expect(screen.getByRole('heading', { name: /outubro de 2026/i })).toBeTruthy();

    await user.click(nextMonth);
    expect(screen.getByRole('heading', { name: /novembro de 2026/i })).toBeTruthy();

    await user.click(nextMonth);
    expect(screen.getByRole('heading', { name: /dezembro de 2026/i })).toBeTruthy();

    await user.click(nextMonth);
    expect(screen.getByRole('heading', { name: /janeiro de 2027/i })).toBeTruthy();
  });

  it('navigates from January 31 to February instead of skipping the month', async () => {
    vi.setSystemTime(new Date(2026, 0, 31, 12));
    const { user } = await renderCalendar();
    const [, nextMonth] = screen.getAllByRole('button');

    await user.click(nextMonth);

    expect(screen.getByRole('heading', { name: /fevereiro de 2026/i })).toBeTruthy();
    expect(getDayCell(28)).toBeTruthy();
  });

  it('continues displaying habits when loading study sessions fails', async () => {
    estudoService.listarPorUsuario.mockRejectedValue(new Error('Falha ao carregar estudos'));

    await renderCalendar();

    expect(screen.getByText('Leitura')).toBeTruthy();
    expect(screen.queryByText('Física (1h 30m)')).toBeNull();
  });

  it('continues displaying studies when loading habits fails', async () => {
    habitoService.listarPorUsuario.mockRejectedValue(new Error('Falha ao carregar hábitos'));

    await renderCalendar();

    expect(screen.getByText('Física (1h 30m)')).toBeTruthy();
    expect(screen.queryByText('Leitura')).toBeNull();
  });

  it('shows no activities when both data sources fail', async () => {
    estudoService.listarPorUsuario.mockRejectedValue(new Error('Falha ao carregar estudos'));
    habitoService.listarPorUsuario.mockRejectedValue(new Error('Falha ao carregar hábitos'));

    await renderCalendar();

    expect(screen.getByRole('heading', { name: /novembro de 2026/i })).toBeTruthy();
    expect(screen.queryByText('Física (1h 30m)')).toBeNull();
    expect(screen.queryByText('Leitura')).toBeNull();
  });

  it('reloads calendar data after the habits-updated event', async () => {
    const atualizado = [
      { id: 8, nome: 'Revisão', registros: [{ data: '2026-11-22' }] },
    ];
    habitoService.listarPorUsuario
      .mockResolvedValueOnce(habitos)
      .mockResolvedValueOnce(atualizado);

    await renderCalendar();
    expect(screen.getByText('Leitura')).toBeTruthy();

    await act(async () => {
      window.dispatchEvent(new Event('habitosAtualizados'));
      await Promise.resolve();
    });

    expect(habitoService.listarPorUsuario).toHaveBeenCalledTimes(2);
    expect(screen.getByText('Revisão')).toBeTruthy();
    expect(screen.queryByText('Leitura')).toBeNull();
  });
});
