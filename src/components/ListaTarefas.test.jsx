import { describe, test, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ListaTarefas from './ListaTarefas';

const prioridades = [
  { id: 1, nome: 'Alto' },
  { id: 2, nome: 'Médio' },
  { id: 3, nome: 'Baixo' },
];

const projetos = [{ id: 10, nome: 'TaskFlow' }];

function tarefasExemplo() {
  return [
    { id: 1, texto: 'Modelar o banco', coluna: 'afazer', idprioridade: 1, projeto_id: 10 },
    { id: 2, texto: 'Criar a API', coluna: 'andamento', idprioridade: 2, projeto_id: 10 },
    { id: 3, texto: 'Fazer deploy', coluna: 'concluido', idprioridade: 3, projeto_id: null },
  ];
}

describe('ListaTarefas', () => {
  test('com lista vazia, mostra "Nenhuma tarefa" nas 3 colunas', () => {
    render(<ListaTarefas tarefas={[]} />);

    const mensagensVazias = screen.getAllByText('Nenhuma tarefa');
    expect(mensagensVazias).toHaveLength(3);
  });

  test('desenha todas as tarefas nas colunas', () => {
    render(
      <ListaTarefas
        tarefas={tarefasExemplo()}
        prioridades={prioridades}
        projetos={projetos}
      />
    );

    expect(screen.getByText('Modelar o banco')).toBeInTheDocument();
    expect(screen.getByText('Criar a API')).toBeInTheDocument();
    expect(screen.getByText('Fazer deploy')).toBeInTheDocument();
    expect(screen.getAllByText('TaskFlow')).toHaveLength(2);
  });

  test('clicar no ✕ de uma tarefa chama onDeletar com o id dela', async () => {
    const user = userEvent.setup();
    const onDeletar = vi.fn();
    render(
      <ListaTarefas
        tarefas={tarefasExemplo()}
        prioridades={prioridades}
        onDeletar={onDeletar}
      />
    );

    const botoesDeletar = screen.getAllByRole('button', { name: '✕' });
    await user.click(botoesDeletar[1]);

    expect(onDeletar).toHaveBeenCalledTimes(1);
    expect(onDeletar).toHaveBeenCalledWith(2);
  });

  test('clicar em Mover → na primeira tarefa chama onMover(1, "andamento")', async () => {
    const user = userEvent.setup();
    const onMover = vi.fn();
    render(
      <ListaTarefas
        tarefas={tarefasExemplo()}
        prioridades={prioridades}
        onMover={onMover}
      />
    );

    const botoesMover = screen.getAllByRole('button', { name: 'Mover →' });
    await user.click(botoesMover[0]);

    expect(onMover).toHaveBeenCalledTimes(1);
    expect(onMover).toHaveBeenCalledWith(1, 'andamento');
  });

  test('clicar em ← Voltar na tarefa concluída chama onMover(3, "andamento")', async () => {
    const user = userEvent.setup();
    const onMover = vi.fn();
    render(
      <ListaTarefas
        tarefas={tarefasExemplo()}
        prioridades={prioridades}
        onMover={onMover}
      />
    );

    const botoesVoltar = screen.getAllByRole('button', { name: '← Voltar' });
    await user.click(botoesVoltar[1]);

    expect(onMover).toHaveBeenCalledTimes(1);
    expect(onMover).toHaveBeenCalledWith(3, 'andamento');
  });
});