import { describe, test, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TarefaItem from './TarefaItem';

const prioridades = [
  { id: 1, nome: 'Alto' },
  { id: 2, nome: 'Médio' },
  { id: 3, nome: 'Baixo' },
];

describe('TarefaItem', () => {
  test('mostra o texto e o rótulo da prioridade', () => {
    render(
      <TarefaItem
        texto="Estudar Vitest"
        idprioridade={1}
        prioridades={prioridades}
      />
    );

    expect(screen.getByText('Estudar Vitest')).toBeInTheDocument();
    expect(screen.getByText('Alto')).toBeInTheDocument();
  });

  test('sem prioridade, mostra "media"', () => {
    render(<TarefaItem texto="Estudar Vitest" />);

    expect(screen.getByText('media')).toBeInTheDocument();
  });

  test('mostra o responsável e o projeto quando informados', () => {
    render(
      <TarefaItem
        texto="Estudar Vitest"
        usuarioId={1}
        usuarios={[{ id: 1, nome: 'Ana Lima' }]}
        projetoId={10}
        projetos={[{ id: 10, nome: 'TaskFlow' }]}
      />
    );

    expect(screen.getByText('Ana Lima')).toBeInTheDocument();
    expect(screen.getByText('TaskFlow')).toBeInTheDocument();
  });

  test('clicar no ✕ chama o onDeletar', async () => {
    const user = userEvent.setup();
    const onDeletar = vi.fn();
    render(<TarefaItem texto="Estudar" onDeletar={onDeletar} />);

    await user.click(screen.getByRole('button', { name: '✕' }));

    expect(onDeletar).toHaveBeenCalledTimes(1);
  });

  test('duplo clique no texto chama o onEditar', async () => {
    const user = userEvent.setup();
    const onEditar = vi.fn();
    render(<TarefaItem texto="Estudar" onEditar={onEditar} />);

    await user.dblClick(screen.getByText('Estudar'));

    expect(onEditar).toHaveBeenCalledTimes(1);
  });
});