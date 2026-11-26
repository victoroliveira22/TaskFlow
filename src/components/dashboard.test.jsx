import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Dashboard from '../pages/Dashboard';
import { AuthProvider } from '../contexts/AuthContext';
import api from '../api';

vi.mock('../api', () => ({
  default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
  mensagensDeErro: vi.fn(() => ['erro']),
}));

const respostas = {
  '/prioridades': [
    { id: 1, nome: 'Alto' },
    { id: 2, nome: 'Médio' },
  ],
  '/tarefas': [
    {
      id: 1,
      texto: 'Modelar o banco',
      coluna: 'afazer',
      idprioridade: 1,
    },
    {
      id: 2,
      texto: 'Criar a API',
      coluna: 'andamento',
      idprioridade: 2,
    },
  ],
  '/usuarios': [{ id: 1, nome: 'Ana Lima' }],
  '/projetos': [{ id: 10, nome: 'TaskFlow' }],
};

function desenharDashboard() {
  render(
    <AuthProvider>
      <Dashboard />
    </AuthProvider>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  api.get.mockImplementation((url) =>
    Promise.resolve({ data: respostas[url] })
  );
});

describe('Dashboard', () => {
  test('mostra Carregando enquanto a API não responde', () => {
    desenharDashboard();

    expect(screen.getByText('Carregando tarefas...')).toBeInTheDocument();
  });

  test('carrega e mostra as tarefas da API', async () => {
    desenharDashboard();

    expect(await screen.findByText('Modelar o banco')).toBeInTheDocument();
    expect(screen.getByText('Criar a API')).toBeInTheDocument();
  });

  test('mostra erro quando a API falha ao carregar', async () => {
    api.get.mockRejectedValueOnce(new Error('Falha de rede'));
    desenharDashboard();

    expect(
      await screen.findByText('Erro ao carregar dados do servidor. Verifique a conexão.')
    ).toBeInTheDocument();
  });

  test('cria uma nova tarefa e mostra na tela', async () => {
    const user = userEvent.setup();
    const novaTarefa = {
      id: 3,
      texto: 'Testar o Dashboard',
      coluna: 'afazer',
      idprioridade: 2,
    };

    api.post.mockResolvedValue({ data: novaTarefa });
    desenharDashboard();

    await screen.findByText('Modelar o banco');

    api.get.mockImplementation((url) => {
      if (url === '/tarefas') {
        return Promise.resolve({ data: [...respostas['/tarefas'], novaTarefa] });
      }
      return Promise.resolve({ data: respostas[url] });
    });

    const botoesMais = screen.getAllByRole('button', { name: '+' });
    await user.click(botoesMais[0]);

    await user.type(screen.getByPlaceholderText('Escreva a tarefa...'), 'Testar o Dashboard');

    const selects = screen.getAllByRole('combobox');
    await user.selectOptions(selects[0], 'Médio');
    await user.selectOptions(selects[1], 'Ana Lima');
    await user.selectOptions(selects[2], 'TaskFlow');

    await user.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(api.post).toHaveBeenCalledWith('/tarefas', {
      texto: 'Testar o Dashboard',
      coluna: 'afazer',
      idprioridade: 2,
      prioridade: 2,
      usuario_id: 1,
      projeto_id: 10,
    });
    expect(await screen.findByText('Testar o Dashboard')).toBeInTheDocument();
  });
});