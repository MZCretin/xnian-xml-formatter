import { setup, el } from './ui';

// Only re-indent element-only content. Preserve mixed text, CDATA and xml:space.
function tidyXML(source: string, indent: string) {
  if (source.length > 300000 || /<!DOCTYPE/i.test(source)) throw Error();
  const doc = new DOMParser().parseFromString(source, 'application/xml');
  if (doc.querySelector('parsererror')) throw Error();
  function visit(element: Element, level: number) {
    if (level > 80) throw Error();
    const children = Array.from(element.childNodes);
    if (
      !children.length ||
      element.getAttribute('xml:space') === 'preserve' ||
      children.some((node) => node.nodeType === 4 || (node.nodeType === 3 && node.textContent?.trim()))
    )
      return;
    const nodes = children.filter((n) => n.nodeType !== 3);
    if (!nodes.length) return;
    for (const child of nodes) if (child instanceof Element) visit(child, level + 1);
    const padding = '\n' + indent.repeat(level);
    element.replaceChildren(...nodes.flatMap((n) => [padding + indent, n]), padding);
  }
  visit(doc.documentElement, 0);
  const header = source.match(/^<\?xml\s[^?]*\?>/)?.[0];
  return (
    (header ? header.replace(/encoding\s*=\s*(["'])[^"']+\1/i, 'encoding="UTF-8"') + '\n' : '') +
    new XMLSerializer().serializeToString(doc)
  );
}
export function utilities(kind: 'uuid' | 'xml' | 'url' | 'bytes' | 'notes') {
  const { panel, preview, t, input, button, select, stat, clear, fail, download, live, reset, line } =
    setup();
  if (kind === 'url') {
    const url = input(t.source, 'https://example.com/path?q=hello%20world&tag=a&tag=b#intro', 'url');
    function update() {
      clear();
      try {
        const v = new URL(url.value);
        if (!['https:', 'http:'].includes(v.protocol)) throw Error();
        stat(t.protocol, v.protocol.slice(0, -1));
        stat(t.host, v.hostname);
        stat(t.port, v.port || (v.protocol === 'https:' ? '443' : '80'));
        stat(t.path, v.pathname);
        stat(t.fragment, v.hash.slice(1) || '—');
        stat(t.params, v.searchParams.size);
        for (const [k, val] of v.searchParams) stat(k || '∅', val || '∅');
      } catch {
        fail();
      }
    }
    url.maxLength = 4096;
    reset(update);
    live(update);
    return;
  }
  const key = 'xnian:notepad:v1';
  const notes = kind === 'notes',
    xml = kind === 'xml';
  const area = (parent: HTMLElement, title: string) => el('textarea', el('label', parent, title));
  const source = kind === 'uuid' ? null : area(panel, t.source);
  const count = kind === 'uuid' ? input(t.count, '5') : null;
  const indent = xml ? select(t.indent, ['2', '4', 'Tab']) : null;
  if (source) {
    source.rows = notes ? 14 : 8;
    source.defaultValue = xml
      ? '<catalog><book id="1"><title>Studio</title></book></catalog>'
      : notes
        ? ''
        : 'Hello 世界';
  }
  const result = xml || count ? area(preview, t.result) : source!;
  if (result !== source) {
    result.readOnly = true;
    result.rows = 10;
  }
  const actions = line();
  const copy = button(
    t.copy,
    async () => {
      try {
        await navigator.clipboard.writeText(result.value);
        copy.textContent = t.copied;
      } catch {
        result.focus();
        result.select();
      }
    },
    actions,
    true,
  );
  const status = el('span', panel);
  status.role = 'status';
  function update() {
    clear();
    copy.disabled = true;
    copy.textContent = t.copy;
    status.textContent = '';
    try {
      if (result !== source) result.value = '';
      if (count) {
        const n = count.valueAsNumber;
        if (!Number.isInteger(n) || n < 1 || n > 1000) throw Error();
        result.value = Array.from({ length: n }, () => crypto.randomUUID()).join('\n');
      } else if (indent && source) {
        if (!source.value.trim()) return;
        result.value = tidyXML(
          source.value,
          indent.selectedIndex === 2 ? '\t' : ' '.repeat(Number(indent.value)),
        );
      } else if (source) {
        const s = source.value;
        stat('UTF-8 · B', new TextEncoder().encode(s).byteLength);
        stat(t.points, Array.from(s).length);
        stat('UTF-16', s.length);
        stat(t.lines, s ? s.split('\n').length : 0);
      }
      if (!result.value) return;
      copy.disabled = false;
      download(
        new Blob([result.value], {
          type: xml ? 'application/xml;charset=utf-8' : 'text/plain;charset=utf-8',
        }),
        xml ? 'formatted.xml' : kind + '.txt',
      );
    } catch {
      fail();
    }
  }
  if (count) button(t.generate, update, actions);
  if (notes && source) {
    const storage = line();
    button(
      t.save,
      () => {
        try {
          if (!source.value.trim()) return;
          localStorage.setItem(key, source.value);
          status.textContent = t.saved;
        } catch {
          fail();
        }
      },
      storage,
    );
    button(
      t.restore,
      () => {
        try {
          const previous = localStorage.getItem(key);
          if (previous === null) {
            status.textContent = t.empty;
            return;
          }
          if (source.value && source.value !== previous && !confirm(t.replace)) return;
          source.value = previous;
          update();
        } catch {
          fail();
        }
      },
      storage,
      true,
    );
    button(
      t.forget,
      () => {
        try {
          if (confirm(t.confirm)) {
            localStorage.removeItem(key);
            status.textContent = t.removed;
          }
        } catch {
          fail();
        }
      },
      storage,
      true,
    );
    button(
      t.reset,
      () => {
        if (!source.value || confirm(t.replace)) {
          source.value = '';
          update();
        }
      },
      actions,
      true,
    );
  } else reset(update, actions);
  live(update);
}
