import React, { useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';

interface UploadStepProps {
  onFilesSelected: (files: FileList) => void;
}

export const UploadStep = ({ onFilesSelected }: UploadStepProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesSelected(e.dataTransfer.files);
    }
  };

  return (
    <div className="w-full max-w-2xl text-center flex flex-col items-center justify-center h-full p-4 mx-auto">
      <div className="space-y-2 mb-8">
        <h2 className="text-4xl font-bold text-white tracking-tight">Corrija a Perspectiva</h2>
        <p className="text-green-500">Bibliotecas prontas para uso</p>
      </div>
      
      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        className={`w-full bg-[#161B22] border-2 border-dashed rounded-xl p-16 cursor-pointer transition-all duration-300 flex flex-col items-center gap-4
          ${isDragOver ? 'border-[#2F81F7] bg-[#1C2128]' : 'border-[#30363D] hover:border-[#2F81F7] hover:bg-[#1C2128]'}`}
      >
        <div className="bg-[#21262D] p-3 rounded-full border border-[#30363D]">
          <UploadCloud className="w-10 h-10 text-[#8B949E]" />
        </div>
        <p className="text-white">Arraste e solte seus arquivos aqui</p>
        <div className="flex flex-col items-center">
          <p className="text-[#8B949E] text-sm my-2">ou</p>
          <button className="btn btn-primary">Selecionar do Computador</button>
        </div>
      </div>
      
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept="image/png, image/jpeg, application/pdf"
        multiple
        onChange={(e) => e.target.files && onFilesSelected(e.target.files)}
      />
      <p className="text-xs text-[#8B949E] mt-6">Suporta: JPG, PNG, PDF. Tamanho máximo: 50MB.</p>
    </div>
  );
};
