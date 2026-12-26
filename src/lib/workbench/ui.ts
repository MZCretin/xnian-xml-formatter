export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  parent: HTMLElement,
  content = '',
  cls = '',
) {
  const node = document.createElement(tag);
  node.textContent = content;
  node.className = cls;
  parent.append(node);
  return node;
}
export const fmt = new Intl.NumberFormat(document.documentElement.lang, { maximumFractionDigits: 5 }).format;
export function setup() {
  const root = document.querySelector<HTMLElement>('[data-workbench]')!;
  const t: Record<string, string> = JSON.parse(root.dataset.workbench!);
  const panel = root.querySelector<HTMLElement>('.controls')!,
    preview = root.querySelector<HTMLElement>('.preview')!,
    out = root.querySelector('output')!,
    links = root.querySelector<HTMLElement>('.downloads')!;
  const urls: string[] = [];
  function clear() {
    urls.splice(0).forEach((url) => URL.revokeObjectURL(url));
    links.replaceChildren();
    out.replaceChildren();
  }
  function fail() {
    clear();
    out.textContent = t.error;
  }
  function stat(label: string, value: string | number) {
    const row = el('div', out, '', 'stat');
    el('span', row, label);
    el('strong', row, typeof value === 'number' ? fmt(value) : value);
  }
  function download(blob: Blob, name: string) {
    const a = el('a', links, name, 'button');
    a.download = name;
    a.href = URL.createObjectURL(blob);
    urls.push(a.href);
  }
  function input(label: string, value = '', type = 'number', parent = panel) {
    const box = el('label', parent, label),
      f = el('input', box);
    f.type = type;
    if (type !== 'file') f.defaultValue = value;
    f.required = true;
    if (type === 'number') f.step = 'any';
    return f;
  }
  function select(label: string, items: string[], parent = panel) {
    const box = el('label', parent, label),
      s = el('select', box);
    for (const item of items) el('option', s, item);
    return s;
  }
  function button(label: string, click: () => void, parent = panel, secondary = false) {
    const b = el('button', parent, label, 'button' + (secondary ? ' secondary' : ''));
    b.type = 'button';
    b.onclick = click;
    return b;
  }
  function line(parent = panel) {
    return el('div', parent, '', 'line');
  }
  function live(update: () => void) {
    panel.addEventListener('input', update);
    update();
  }
  function reset(update: () => void, parent = panel) {
    button(
      t.reset,
      () => {
        panel.querySelectorAll('input,select,textarea').forEach((f) => {
          if (f instanceof HTMLInputElement) {
            f.value = f.defaultValue;
            f.checked = f.defaultChecked;
          } else if (f instanceof HTMLSelectElement) f.selectedIndex = 0;
          else if (f instanceof HTMLTextAreaElement) f.value = f.defaultValue;
        });
        update();
      },
      parent,
      true,
    );
  }
  return {
    t,
    panel,
    preview,
    out,
    links,
    clear,
    stat,
    download,
    input,
    select,
    button,
    line,
    live,
    reset,
    fail,
  };
}
