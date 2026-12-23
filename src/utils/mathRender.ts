import katex from 'katex';

/**
 * Safely renders mixed Russian prose with inline `$...$`, display `$$...$$`,
 * and lightweight `**bold**`, `*italic*`, `` `code` `` markup into sanitized HTML.
 */
export function renderRichMathHtml(input: string): string {
  if (!input) return '';
  const mathTokens: string[] = [];

  const withPlaceholders = input.replace(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g, (_match, disp, inl) => {
    const isDisplay = disp !== undefined;
    const expr = (isDisplay ? disp : inl).trim();
    let rendered = '';
    try {
      rendered = katex.renderToString(expr, {
        displayMode: isDisplay,
        throwOnError: false,
        strict: false,
      });
    } catch {
      rendered = escapeHtml(expr);
    }
    const idx = mathTokens.length;
    mathTokens.push(rendered);
    return `@@KTX${idx}@@`;
  });

  // Escape any non-math HTML characters first (XSS-safe!)
  let safe = escapeHtml(withPlaceholders);
  safe = safe.replace(/\n/g, '<br />');
  safe = safe.replace(/\*\*([\s\S]+?)\*\*/g, '<strong>$1</strong>');
  safe = safe.replace(/(?<!\*)\*(?!\s)([^*\n]+?)(?<!\s)\*(?!\*)/g, '<em>$1</em>');
  safe = safe.replace(/`([^`]+?)`/g, '<code class="font-mono text-[0.9em] px-1 py-0.5 rounded bg-subtle">$1</code>');

  for (let i = 0; i < mathTokens.length; i++) {
    safe = safe.replace(`@@KTX${i}@@`, () => mathTokens[i]);
  }
  return safe;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
