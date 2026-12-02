import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useApp } from '../context/AppContext';
import { estudoService } from '../services/estudoService';
import Estatisticas from './Estatisticas';

vi.mock('../context/AppContext', () => ({
  useApp: vi.fn(),
}));

vi.mock('../services/estudoService', () => ({
  estudoService: {
    listarPorUsuario: vi.fn(),
  },
}));

vi.mock('react-chartjs-2', () => ({
  Bar: ({ data }) => (
    <div
      data-testid="bar-chart"
      data-labels={JSON.stringify(data.labels)}
      data-values={JSON.stringify(data.datasets[0].data)}
    />
  ),
  Pie: ({ data }) => (
    <div
      data-testid="pie-chart"
      data-labels={JSON.stringify(data.labels)}
      data-values={JSON.stringify(data.datasets[0].data)}
    />
  ),
}));

function getChartData(testId) {
  const chart = screen.getByTestId(testId);
  return {
    labels: JSON.parse(chart.dataset.labels),
    values: JSON.parse(chart.dataset.values),
  };
}

describe('Estatisticas', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useApp.mockReturnValue({ user: { id: 7 } });
    estudoService.listarPorUsuario.mockResolvedValue([]);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('groups sessions by discipline and sums their durations', async () => {
    estudoService.listarPorUsuario.mockResolvedValue([
      { disciplinaNome: 'Biologia', tempoEstudado: 3600 },
      { disciplinaNome: 'Biologia', tempoEstudado: 1800 },
      { disciplinaNome: 'História', tempoEstudado: 1800 },
    ]);

    render(<Estatisticas />);

    await screen.findByTestId('bar-chart');
    expect(getChartData('bar-chart')).toEqual({
      labels: ['Biologia', 'História'],
      values: [1.5, 0.5],
    });
  });

  it('converts the total duration in seconds to hours for the chart', async () => {
    estudoService.listarPorUsuario.mockResolvedValue([
      { disciplinaNome: 'Química', tempoEstudado: 5400 },
    ]);

    render(<Estatisticas />);

    await screen.findByTestId('bar-chart');
    expect(getChartData('bar-chart')).toEqual({
      labels: ['Química'],
      values: [1.5],
    });
  });

  it('passes each discipline duration to the distribution chart', async () => {
    estudoService.listarPorUsuario.mockResolvedValue([
      { disciplinaNome: 'Física', tempoEstudado: 7200 },
      { disciplinaNome: 'Artes', tempoEstudado: 3600 },
    ]);

    render(<Estatisticas />);

    await screen.findByTestId('pie-chart');
    expect(getChartData('pie-chart')).toEqual({
      labels: ['Física', 'Artes'],
      values: [2, 1],
    });
  });

  it('renders the grouped data in the bar chart', async () => {
    estudoService.listarPorUsuario.mockResolvedValue([
      { disciplinaNome: 'Física', tempoEstudado: 3600 },
      { disciplinaNome: 'Matemática', tempoEstudado: 7200 },
    ]);

    render(<Estatisticas />);

    await screen.findByTestId('bar-chart');
    expect(getChartData('bar-chart')).toEqual({
      labels: ['Física', 'Matemática'],
      values: [1, 2],
    });
  });

  it('shows empty-state messages and no charts when there are no study records', async () => {
    render(<Estatisticas />);

    expect(
      await screen.findByText('Lance estudos no histórico para gerar os gráficos.')
    ).toBeTruthy();
    expect(screen.getByText('Dados insuficientes.')).toBeTruthy();
    expect(screen.queryByTestId('bar-chart')).toBeNull();
    expect(screen.queryByTestId('pie-chart')).toBeNull();
  });

  it('updates both charts when the authenticated user changes', async () => {
    estudoService.listarPorUsuario.mockImplementation(async (userId) => (
      userId === 7
        ? [{ disciplinaNome: 'Biologia', tempoEstudado: 3600 }]
        : [
            { disciplinaNome: 'Física', tempoEstudado: 7200 },
            { disciplinaNome: 'Artes', tempoEstudado: 3600 },
          ]
    ));

    const { rerender } = render(<Estatisticas />);

    await screen.findByTestId('bar-chart');
    expect(getChartData('bar-chart')).toEqual({
      labels: ['Biologia'],
      values: [1],
    });

    useApp.mockReturnValue({ user: { id: 8 } });
    rerender(<Estatisticas />);

    await waitFor(() => {
      expect(getChartData('bar-chart')).toEqual({
        labels: ['Física', 'Artes'],
        values: [2, 1],
      });
      expect(getChartData('pie-chart')).toEqual({
        labels: ['Física', 'Artes'],
        values: [2, 1],
      });
    });
    expect(estudoService.listarPorUsuario).toHaveBeenLastCalledWith(8);
  });

  it('logs a load error and shows empty-state messages when loading fails', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    estudoService.listarPorUsuario.mockRejectedValue(new Error('Falha ao carregar estudos'));

    render(<Estatisticas />);

    expect(
      await screen.findByText('Lance estudos no histórico para gerar os gráficos.')
    ).toBeTruthy();
    expect(screen.getByText('Dados insuficientes.')).toBeTruthy();
    expect(consoleError).toHaveBeenCalledWith(
      'Erro ao buscar registros para os gráficos:',
      expect.any(Error)
    );
  });
});
