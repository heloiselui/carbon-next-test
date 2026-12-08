import { expect, test as base } from '@playwright/test';
import { watchForErrors } from '../support/page-errors.js';
import { expectRegisteredElements } from '../support/registration.js';

const test = base.extend({
  page: async ({ page }, use) => {
    const errors = watchForErrors(page);
    await use(page);
    // Angular's own <consumer-app> is not a custom element.
    await expectRegisteredElements(page, 'cds-');
    expect(errors, 'page reported errors').toEqual([]);
  },
});

async function openApp(page, query = '') {
  await page.goto('/' + query);
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
}

test('the Angular-only page registers prefixed elements without defining raw elements', async ({
  page,
}) => {
  await openApp(page);
  await expect(
    page.getByRole('button', { name: 'Angular action', exact: true })
  ).toBeVisible();
  expect(
    await page.evaluate(() => ({
      angularButton: Boolean(customElements.get('cds-ng-button')),
      rawButton: Boolean(customElements.get('cds-button')),
    }))
  ).toEqual({ angularButton: true, rawButton: false });
});

for (const order of ['wc-first', 'angular-first']) {
  test(`Angular and Web Components coexist when loaded ${order}`, async ({
    page,
  }) => {
    await openApp(page, '?order=' + order);
    await page
      .getByRole('button', { name: 'Angular action', exact: true })
      .click();
    await expect(
      page.getByRole('status', { name: 'Angular clicks' })
    ).toHaveText('1');
    await expect(
      page.getByRole('status', { name: 'Web Component clicks' })
    ).toHaveText('0');
    await page
      .getByRole('button', { name: 'Web Component action', exact: true })
      .click();
    await expect(
      page.getByRole('status', { name: 'Web Component clicks' })
    ).toHaveText('1');
    await expect(
      page.getByRole('status', { name: 'Angular clicks' })
    ).toHaveText('1');
  });
}

test('Reactive Forms synchronize user input, programmatic values, reset and disabled state', async ({
  page,
}) => {
  await openApp(page);
  const form = page.getByRole('region', { name: 'Reactive form', exact: true });
  const name = form.getByRole('textbox', { name: 'Name', exact: true });
  const updates = form.getByRole('checkbox', {
    name: 'Receive updates',
    exact: true,
  });
  const value = form.getByRole('status', { name: 'Form value', exact: true });

  await expect(name).toHaveValue('Ada');
  await expect(updates).not.toBeChecked();
  await name.fill('Lin');
  await name.press('Tab');
  await expect(form.getByRole('status', { name: 'Name touched' })).toHaveText(
    'true'
  );
  await updates.press('Space');
  await expect(updates).toBeChecked();
  await expect(value).toHaveText('{"name":"Lin","updates":true}');
  await expect(
    form.getByRole('status', { name: 'Checkbox events' })
  ).toHaveText('1');
  await form.getByRole('button', { name: 'Load account', exact: true }).click();
  await expect(name).toHaveValue('Grace');
  await expect(updates).toBeChecked();
  await form
    .getByRole('button', { name: 'Toggle disabled', exact: true })
    .click();
  await expect(name).toBeDisabled();
  await expect(updates).toBeDisabled();
  await form
    .getByRole('button', { name: 'Toggle disabled', exact: true })
    .click();
  await expect(name).toBeEnabled();
  await expect(updates).toBeEnabled();

  await form
    .getByRole('button', { name: 'Reset account', exact: true })
    .click();
  await expect(name).toHaveValue('Ada');
  await expect(updates).not.toBeChecked();
  await expect(value).toHaveText('{"name":"Ada","updates":false}');
  await expect(form.getByRole('status', { name: 'Name touched' })).toHaveText(
    'false'
  );
});

test('ngModel receives user input through the published value accessor', async ({
  page,
}) => {
  await openApp(page);
  const input = page.getByRole('textbox', { name: 'Nickname', exact: true });
  await expect(input).toHaveValue('Carbon');
  await input.fill('Ada');
  await expect(page.getByRole('status', { name: 'Nickname value' })).toHaveText(
    'Ada'
  );
});

test('Angular adds a composed table row with a working selection control', async ({
  page,
}) => {
  await openApp(page);
  const table = page.getByRole('region', {
    name: 'Dynamic table',
    exact: true,
  });
  const rows = table.locator('cds-ng-table-body > cds-ng-table-row');
  await expect(rows).toHaveCount(1);
  await table.getByRole('button', { name: 'Add row', exact: true }).click();
  await expect(rows).toHaveCount(2);
  await expect(
    rows.nth(1).getByText('Server 2', { exact: true })
  ).toBeVisible();
  const checkbox = rows
    .nth(1)
    .getByRole('checkbox', { name: 'Select Server 2', exact: true });
  await checkbox.press('Space');
  await expect(checkbox).toBeChecked();
  await expect(
    table.getByRole('status', { name: 'Last row selection' })
  ).toHaveText('Server 2');
});
