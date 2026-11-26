import { describe, test, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TarefaItem from './TarefaItem';
import ListaTarefas from './ListaTarefas';

const projetos = [{ id: 10, nome: 'TaskFlow' }];

function tarefasExemplo() {
  return [
    { id: 1, texto: 'Modelar o banco', coluna: 'afazer', idprioridade: 1, projeto_id: 10 },
    { id: 2, texto: 'Criar a API', coluna: 'andamento', idprioridade: 2, projeto_id: 10 },
    { id: 3, texto: 'Fazer deploy', coluna: 'concluido', idprioridade: 3, projeto_id: null },
  ];
}

describe('Exercício Dia 7', () => {
  test('1. Tarefa na última coluna (Concluidas) mostra "← Voltar" e não mostra "Mover →"', () => {
    render(
      <ListaTarefas
        tarefas={[{ id: 3, texto: 'Fazer deploy', coluna: 'concluido' }]}
        onMover={vi.fn()}
      />
    );

    expect(screen.getByRole('button', { name: '← Voltar' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Mover →' })).not.toBeInTheDocument();
  });

  test('2. Clicar em "← Voltar" na tarefa concluída chama o onMover com (3, "andamento")', async () => {
    const user = userEvent.setup();
    const onMover = vi.fn();
    render(
      <ListaTarefas
        tarefas={[{ id: 3, texto: 'Fazer deploy', coluna: 'concluido' }]}
        onMover={onMover}
      />
    );

    await user.click(screen.getByRole('button', { name: '← Voltar' }));

    expect(onMover).toHaveBeenCalledTimes(1);
    expect(onMover).toHaveBeenCalledWith(3, 'andamento');
  });

  test('3. No ListaTarefas com as 3 tarefas, o projeto "TaskFlow" aparece 2 vezes', () => {
    render(<ListaTarefas tarefas={tarefasExemplo()} projetos={projetos} />);

    const projetosNaTela = screen.getAllByText('TaskFlow');
    expect(projetosNaTela).toHaveLength(2);
  });

  test('4. A tarefa sem projeto não exibe bloco de projeto', () => {
    render(
      <TarefaItem
        texto="Fazer deploy"
        projetoId={null}
        projetos={projetos}
      />
    );

    expect(screen.queryByText(/Projeto:/)).not.toBeInTheDocument();
  });

  test('5. ListaTarefas no Kanban: clicar em "Mover →" da primeira tarefa chama onMover(1, "andamento")', async () => {
    const user = userEvent.setup();
    const onMover = vi.fn();
    render(
      <ListaTarefas
        tarefas={tarefasExemplo()}
        onMover={onMover}
      />
    );

    const botoesMover = screen.getAllByRole('button', { name: 'Mover →' });
    await user.click(botoesMover[0]);

    expect(onMover).toHaveBeenCalledTimes(1);
    expect(onMover).toHaveBeenCalledWith(1, 'andamento');
  });
});