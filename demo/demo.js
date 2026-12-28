// Palette and mode come from the address, so any state of the page can be linked to: ?palette=hera&mode=dark
const params = new URLSearchParams(location.search);

function apply() {
  const palette = params.get('palette') ?? 'hera';
  const mode = params.get('mode') ?? '';
  document.getElementById('palette').href = `../dist/${palette}.css`;
  document.getElementById('icon').href = `../dist/${palette}-icon.svg`;
  document.getElementById('logo-use')?.setAttribute('href', `../logos/${palette}.svg#logo`);
  const name = document.getElementById('logo-name');
  if (name) name.textContent = palette[0].toUpperCase() + palette.slice(1);
  if (mode) document.documentElement.dataset.theme = mode;
  else delete document.documentElement.dataset.theme;
}
apply();

addEventListener('DOMContentLoaded', () => {
  apply();
  for (const [id, key, fallback] of [['pick-palette', 'palette', 'hera'], ['pick-mode', 'mode', '']]) {
    const select = document.getElementById(id);
    select.value = params.get(key) ?? fallback;
    select.addEventListener('change', () => {
      params.set(key, select.value);
      history.replaceState(null, '', `?${params}`);
      apply();
    });
  }
  document.getElementById('f-some').indeterminate = true;
  for (const button of document.querySelectorAll('[data-notify]')) {
    const messages = { primary: 'Three guests answered today', success: 'Expense saved', danger: 'The invitation could not be sent' };
    button.addEventListener('click', () => UIkit.notification(messages[button.dataset.notify], { status: button.dataset.notify, pos: 'top-right' }));
  }
});

const style = document.createElement('style');
style.textContent = `
  .demo-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  .ol-attention { color: var(--ol-accent-text); font-weight: 600; }
  @media (max-width: 959px) { body { padding-bottom: 72px; } }`;
document.head.append(style);
