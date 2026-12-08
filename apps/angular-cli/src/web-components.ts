import '@carbon/web-components/es/components/button/index.js';

// Raw web components live outside Angular's templates; wrapper templates retain
// strict checking without CUSTOM_ELEMENTS_SCHEMA.
const section = document.getElementById('web-components')!;
const button = document.createElement('cds-button');
button.textContent = 'Web Component action';
const result = document.createElement('output');
result.setAttribute('aria-label', 'Web Component clicks');
result.textContent = '0';
let clicks = 0;
button.addEventListener('click', () => {
  result.textContent = String(++clicks);
});
section.append(button, result);
section.hidden = false;
