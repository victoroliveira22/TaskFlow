import { test, expect } from '@playwright/test';

async function fazerLogin(page) {
  await page.goto('/login');
  await page.getByPlaceholder('E-mail').fill(process.env.E2E_EMAIL);
  await page.getByPlaceholder('Senha').fill(process.env.E2E_SENHA);
  await page.getByRole('button', { name: 'Entrar' }).click();

  await expect(page.getByRole('heading', { name: 'A Fazer' })).toBeVisible();
}

function coluna(page, titulo) {
  return page.locator('.coluna').filter({
    has: page.getByRole('heading', { name: titulo }),
  });
}

test('ciclo de vida de uma tarefa: criar, mover e excluir', async ({ page }) => {
  const nome = `Tarefa E2E ${Date.now()}`;

  await fazerLogin(page);

  await coluna(page, 'A Fazer').getByRole('button', { name: '+' }).click();
  await page.getByPlaceholder('Escreva a tarefa...').fill(nome);
  await page.getByRole('button', { name: 'Salvar' }).click();

  await expect(coluna(page, 'A Fazer').getByText(nome)).toBeVisible();
  await page.reload();
  await expect(coluna(page, 'A Fazer').getByText(nome)).toBeVisible();

  const card = page.locator('.card-wrapper', { hasText: nome });
  await card.getByRole('button', { name: 'Mover →' }).click();

  await expect(coluna(page, 'Em Andamento').getByText(nome)).toBeVisible();

  page.once('dialog', (dialog) => dialog.accept());
  await card.getByRole('button', { name: '✕' }).click();

  await expect(page.getByText(nome)).toHaveCount(0);
  await page.reload();
  await expect(page.getByText(nome)).toHaveCount(0);
});