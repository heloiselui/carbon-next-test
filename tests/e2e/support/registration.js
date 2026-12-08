import { expect } from '@playwright/test';

export async function expectRegisteredElements(page, prefix = '') {
  await expect
    .poll(
      () =>
        page.evaluate((prefix) => {
          const missing = new Set();
          function visit(root) {
            for (const element of root.querySelectorAll('*')) {
              if (
                element.localName.includes('-') &&
                element.localName.startsWith(prefix) &&
                !customElements.get(element.localName)
              ) {
                missing.add(element.localName);
              }
              if (element.shadowRoot) {
                visit(element.shadowRoot);
              }
            }
          }
          visit(document);
          return [...missing].sort();
        }, prefix),
      { message: 'Every rendered custom element must be registered' }
    )
    .toEqual([]);
}
