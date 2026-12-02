import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { estudoService } from '../services/estudoService';
import { metaService } from '../services/metaService';
import Dashboard from './Dashboard';

vi.mock('../context/AppContext', () => ({
  useApp: vi.fn(),
}));

vi.mock('../services/estudoService', () => ({
  estudoService: {
    listarPorUsuario: vi.fn(),
  },
}));

vi.mock('../services/metaService', () => ({
  metaService: {
    listarPorUsuario: vi.fn(),
  },
}));

function renderDashboard() {
  return render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <Dashboard />
    </MemoryRouter>
  );
}

describe('Dashboard', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useApp.mockReturnValue({ user: { id: 7, nome: 'Ana' } });
    metaService.listarPorUsuario.mockResolvedValue([]);
    estudoService.listarPorUsuario.mockResolvedValue([]);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('calculates the average study time over distinct study days', async () => {
    estudoService.listarPorUsuario.mockResolvedValue([
      { data: '2026-11-20', disciplinaNome: 'Física', tempoEstudado: 3600 },
      { data: '2026-11-20', disciplinaNome: 'Química', tempoEstudado: 1800 },
      { data: '2026-11-21', disciplinaNome: 'Matemática', tempoEstudado: 3600 },
    ]);

    renderDashboard();

    expect(await screen.findByText('1h 15m')).toBeTruthy();
    expect(estudoService.listarPorUsuario).toHaveBeenCalledWith(7);
  });

  it('calculates the percentage and count of completed goals', async () => {
    metaService.listarPorUsuario.mockResolvedValue([
      { id: 1, nome: 'Meta por progresso', jaRealizado: 10, metaTotal: 10 },
      { id: 2, nome: 'Meta concluída', jaRealizado: 0, metaTotal: 5, concluida: true },
      { id: 3, nome: 'Meta ativa', jaRealizado: 2, metaTotal: 10 },
      { id: 4, nome: 'Outra meta ativa', jaRealizado: 1, metaTotal: 8 },
    ]);

    renderDashboard();

    expect(await screen.findByText('50%')).toBeTruthy();
    expect(screen.getByText('2 / 4')).toBeTruthy();
    expect(metaService.listarPorUsuario).toHaveBeenCalledWith(7);
  });

  it('identifies the discipline with the most study time', async () => {
    estudoService.listarPorUsuario.mockResolvedValue([
      { data: '2026-11-20', disciplinaNome: 'Física', tempoEstudado: 7200 },
      { data: '2026-11-21', disciplinaNome: 'Física', tempoEstudado: 3600 },
      { data: '2026-11-21', disciplinaNome: 'Química', tempoEstudado: 7200 },
    ]);

    renderDashboard();

    expect(await screen.findByText('Física')).toBeTruthy();
  });

  it('shows active goals with their progress and units', async () => {
    metaService.listarPorUsuario.mockResolvedValue([
      {
        id: 1,
        nome: 'Ler livros',
        jaRealizado: 3,
        metaTotal: 12,
        unidade: 'livros',
        concluida: false,
      },
    ]);

    renderDashboard();

    expect(await screen.findByText('Ler livros')).toBeTruthy();
    expect(screen.getByText('Em Andamento')).toBeTruthy();
    expect(screen.getByText('25%')).toBeTruthy();
    expect(screen.getByText('3 / 12 livros')).toBeTruthy();
  });

  it('shows the completed-all-goals message when every goal is complete', async () => {
    metaService.listarPorUsuario.mockResolvedValue([
      { id: 1, nome: 'Concluída por progresso', jaRealizado: 5, metaTotal: 5 },
      { id: 2, nome: 'Concluída por status', jaRealizado: 1, metaTotal: 10, concluida: 'true' },
    ]);

    renderDashboard();

    expect(
      await screen.findByText(/Você já concluiu todas as suas 2 meta\(s\) cadastrada\(s\)!/)
    ).toBeTruthy();
    expect(screen.getByText('100%')).toBeTruthy();
    expect(screen.queryByText('Em Andamento')).toBeNull();
  });

  it('shows zero indicators and the empty-goals message when there is no data', async () => {
    renderDashboard();

    expect(await screen.findByText('0h')).toBeTruthy();
    expect(screen.getByText('0%')).toBeTruthy();
    expect(screen.getByText('Nenhuma')).toBeTruthy();
    expect(screen.getByText('0 / 0')).toBeTruthy();
    expect(
      screen.getByText('Nenhuma meta cadastrada no momento. Vá até a tela de Metas para criar a primeira!')
    ).toBeTruthy();
  });

  it('refreshes indicators when the authenticated user changes', async () => {
    metaService.listarPorUsuario.mockImplementation(async (userId) => (
      userId === 7
        ? [{ id: 1, nome: 'Meta inicial', jaRealizado: 1, metaTotal: 1 }]
        : [
            { id: 2, nome: 'Meta concluída', jaRealizado: 1, metaTotal: 1 },
            { id: 3, nome: 'Meta ativa', jaRealizado: 1, metaTotal: 4 },
          ]
    ));
    estudoService.listarPorUsuario.mockImplementation(async (userId) => (
      userId === 7
        ? [{ data: '2026-11-20', disciplinaNome: 'Física', tempoEstudado: 3600 }]
        : [
            { data: '2026-11-20', disciplinaNome: 'Biologia', tempoEstudado: 3600 },
            { data: '2026-11-21', disciplinaNome: 'Biologia', tempoEstudado: 1800 },
          ]
    ));

    const { rerender } = renderDashboard();

    expect(await screen.findByText('1h')).toBeTruthy();
    expect(screen.getByText('100%')).toBeTruthy();
    expect(screen.getByText('Física')).toBeTruthy();

    useApp.mockReturnValue({ user: { id: 8, nome: 'Bia' } });
    rerender(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Dashboard />
      </MemoryRouter>
    );

    expect(await screen.findByText('45m')).toBeTruthy();
    expect(screen.getByText('50%')).toBeTruthy();
    expect(screen.getByText('Biologia')).toBeTruthy();
    expect(metaService.listarPorUsuario).toHaveBeenLastCalledWith(8);
    expect(estudoService.listarPorUsuario).toHaveBeenLastCalledWith(8);
  });

  it('resets the indicators and logs an error when loading fails', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    estudoService.listarPorUsuario.mockRejectedValue(new Error('Falha ao carregar estudos'));

    renderDashboard();

    expect(await screen.findByText('0 / 0')).toBeTruthy();
    expect(screen.getByText('0h')).toBeTruthy();
    expect(screen.getByText('0%')).toBeTruthy();
    expect(screen.getByText('Nenhuma')).toBeTruthy();
    expect(consoleError).toHaveBeenCalledWith(
      'Dashboard: Erro ao buscar dados do painel:',
      expect.any(Error)
    );
  });
});
