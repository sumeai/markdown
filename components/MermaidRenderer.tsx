
import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';

// Initialize mermaid
mermaid.initialize({
  startOnLoad: false,
  theme: 'dark',
  securityLevel: 'loose',
  fontFamily: 'Inter',
});

interface MermaidRendererProps {
  code: string;
}

const MermaidRenderer: React.FC<MermaidRendererProps> = ({ code }) => {
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mounted = true;
    const render = async () => {
      if (!code.trim()) return;
      try {
        const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
        const { svg: renderedSvg } = await mermaid.render(id, code);
        if (mounted) {
          setSvg(renderedSvg);
          setError(null);
        }
      } catch (err) {
        console.error('Mermaid render error:', err);
        if (mounted) {
          setError('Invalid Mermaid syntax');
        }
      }
    };

    render();
    return () => { mounted = false; };
  }, [code]);

  if (error) {
    return (
      <div className="bg-red-900/20 border border-red-500/50 p-4 rounded text-red-400 text-sm my-2">
        {error}
      </div>
    );
  }

  return (
    <div 
      ref={elementRef} 
      className="flex justify-center p-4 bg-slate-800/50 rounded-lg overflow-x-auto my-4"
      dangerouslySetInnerHTML={{ __html: svg }} 
    />
  );
};

export default MermaidRenderer;
