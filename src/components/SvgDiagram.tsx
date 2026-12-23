import { useMemo } from 'react';

interface SvgDiagramProps {
  svg: string;
  caption?: string;
}

export function SvgDiagram({ svg, caption }: SvgDiagramProps) {
  const dataUri = useMemo(() => {
    const clean = svg.includes('xmlns="http://www.w3.org/2000/svg"')
      ? svg
      : svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
    // Safe UTF-8 base64 encoding for browser
    const bytes = new TextEncoder().encode(clean);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return `data:image/svg+xml;base64,${btoa(bin)}`;
  }, [svg]);

  return (
    <figure className="my-3 flex flex-col items-center">
      <div className="svg-frame max-w-full overflow-x-auto">
        <img
          src={dataUri}
          alt={caption || 'Иллюстрация к задаче'}
          className="block h-auto max-h-[210px] max-w-full"
        />
      </div>
      {caption && (
        <figcaption className="mt-1.5 text-center text-xs text-muted">{caption}</figcaption>
      )}
    </figure>
  );
}
