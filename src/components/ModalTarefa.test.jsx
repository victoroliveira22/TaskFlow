import { describe, test, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ModalTarefa from './ModalTarefa';

const prioridades = [
  { id: 1, descricao: 'Alto' },
  { id: 2, descricao: 'Médio' },
  { id: 3, descricao: 'Baixo' },
];

const usuarios = [
  { id: 1, nome: 'Ana Lima' },
  { id: 2, nome: 'Bruno Melo' },
];

const projetos = [
  { id: 10, nome: 'TaskFlow' },
  { id: 20, nome: 'Site da Escola' },
];

function abrirModal(props = {}) {
  render(
    <ModalTarefa
      aberto={true}
      onFechar={vi.fn()}
      onSalvar={vi.fn()}
      prioridades={prioridades}
      usuarios={usuarios}
      projetos={projetos}
      {...props}
    />
  );
}

describe('ModalTarefa', () => {
  test('fechado, não mostra nada', () => {
    abrirModal({ aberto: false });

    expect(screen.queryByText('Nova tarefa')).not.toBeInTheDocument();
  });

  test('aberto para criar, mostra o título e os campos vazios', () => {
    abrirModal();

    expect(screen.getByRole('heading', { name: 'Nova tarefa' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Escreva a tarefa...')).toHaveValue('');

    const selects = screen.getAllByRole('combobox');
    expect(selects[0]).toHaveValue('');
    expect(selects[1]).toHaveValue('');
    expect(selects[2]).toHaveValue(''); 
  });

  test('aberto para editar, vem preenchido', () => {
    const tarefa = {
      id: 7,
      texto: 'Revisar a API',
      coluna: 'andamento',
      idprioridade: 1,
      usuario_id: 2,
      projeto_id: 20,
    };
    abrirModal({ tarefa });

    expect(screen.getByRole('heading', { name: 'Editar tarefa' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Escreva a tarefa...')).toHaveValue('Revisar a API');

    const selects = screen.getAllByRole('combobox');
    expect(selects[0]).toHaveValue('1');
    expect(selects[1]).toHaveValue('2');
    expect(selects[2]).toHaveValue('20');
  });

  test('o que a pessoa digita aparece no campo', async () => {
    const user = userEvent.setup();
    abrirModal();

    const campo = screen.getByPlaceholderText('Escreva a tarefa...');
    await user.type(campo, 'Estudar mocks');

    expect(campo).toHaveValue('Estudar mocks');
  });

  test('Cancelar chama onFechar', async () => {
    const user = userEvent.setup();
    const onFechar = vi.fn();
    abrirModal({ onFechar });

    await user.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(onFechar).toHaveBeenCalledTimes(1);
  });

  test('não envia e mostra erro local se o texto estiver vazio', async () => {
    const user = userEvent.setup();
    const onSalvar = vi.fn();
    abrirModal({ onSalvar });

    await user.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(screen.getByText('O texto da tarefa não pode estar vazio.')).toBeInTheDocument();
    expect(onSalvar).not.toHaveBeenCalled();
  });

  test('Salvar envia os dados e fecha o modal', async () => {
    const user = userEvent.setup();
    const onSalvar = vi.fn().mockResolvedValue();
    const onFechar = vi.fn();
    abrirModal({ onSalvar, onFechar, coluna: 'afazer' });

    await user.type(screen.getByPlaceholderText('Escreva a tarefa...'), 'Estudar mocks');

    const selects = screen.getAllByRole('combobox');
    await user.selectOptions(selects[0], 'Alto');
    await user.selectOptions(selects[1], 'Ana Lima');
    await user.selectOptions(selects[2], 'TaskFlow');

    await user.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(onSalvar).toHaveBeenCalledWith({
      id: undefined,
      texto: 'Estudar mocks',
      coluna: 'afazer',
      idprioridade: 1,
      usuario_id: 1,
      projeto_id: 10,
    });
    expect(onFechar).toHaveBeenCalledTimes(1);
  });

  test('a API recusa: mostra os erros e não fecha', async () => {
    const user = userEvent.setup();
    const erro400 = {
      response: { data: { erro: { mensagem: 'Erro ao salvar no servidor' } } },
    };
    const onSalvar = vi.fn().mockRejectedValue(erro400);
    const onFechar = vi.fn();
    abrirModal({ onSalvar, onFechar });

    await user.type(screen.getByPlaceholderText('Escreva a tarefa...'), 'Tarefa com erro');
    await user.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(await screen.findByText('Erro ao salvar no servidor')).toBeInTheDocument();
    expect(onFechar).not.toHaveBeenCalled();
  });
});