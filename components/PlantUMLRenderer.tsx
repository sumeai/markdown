
import React from 'react';
import { getPlantUMLUrl } from '../utils/diagrams';

interface PlantUMLRendererProps {
  code: string;
}

const PlantUMLRenderer: React.FC<PlantUMLRendererProps> = ({ code }) => {
  const url = getPlantUMLUrl(code);

  return (
    <div className="flex flex-col items-center p-4 bg-slate-800/50 rounded-lg overflow-x-auto">
      <img src={url} alt="PlantUML Diagram" className="max-w-full h-auto" />
      <div className="mt-2 text-xs text-slate-500 italic">Rendered via Kroki.io</div>
    </div>
  );
};

export default PlantUMLRenderer;
