import { useMemo } from 'react';
import { renderRichMathHtml } from '../utils/mathRender';

interface MathTextProps {
  text: string;
  className?: string;
  as?: 'div' | 'span' | 'p';
}

export function MathText({ text, className = '', as = 'span' }: MathTextProps) {
  const html = useMemo(() => renderRichMathHtml(text), [text]);
  const Tag = as;
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
