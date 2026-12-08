/** Collect errors for the whole test, including runtime registration collisions. */
export function watchForErrors(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (
      (message.type() === 'error' &&
        !message.text().startsWith('Failed to load resource')) ||
      (message.type() === 'warning' &&
        message.text().includes('already defined by a different class'))
    ) {
      errors.push(`console: ${message.text()}`);
    }
  });
  page.on('response', (response) => {
    // Font URLs are left unresolved by some bundlers; see the README.
    if (response.status() >= 400 && !/\.woff2?$/.test(response.url())) {
      errors.push(`${response.status()}: ${response.url()}`);
    }
  });
  page.on('requestfailed', (request) => {
    if (['script', 'stylesheet'].includes(request.resourceType())) {
      errors.push(
        `requestfailed: ${request.url()}: ${request.failure()?.errorText}`
      );
    }
  });
  return errors;
}
