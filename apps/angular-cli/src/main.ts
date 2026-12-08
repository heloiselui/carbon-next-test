import { bootstrapApplication } from '@angular/platform-browser';

async function main() {
  const params = new URLSearchParams(location.search);
  // Keep the two runtimes in separate chunks so the requested import order is real.
  if (params.get('order') === 'wc-first') {
    await import('./web-components');
  }
  const { AppComponent } = await import('./app.component');
  await bootstrapApplication(AppComponent);
  if (params.get('order') === 'angular-first') {
    await import('./web-components');
  }
  document.documentElement.dataset.ready = 'true';
}

void main();
