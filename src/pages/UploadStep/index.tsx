import React, { useRef } from 'react';
import { UploadCloud } from 'lucide-react';
import { useDragAndDrop } from '../../hooks/useDragAndDrop';
import { strings } from '../../utils/strings';

interface UploadStepProps {
  onFilesSelected: (files: FileList) => void;
}

export const UploadStep = ({ onFilesSelected }: UploadStepProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { isDragOver, handleDragOver, handleDragLeave, handleDrop } = useDragAndDrop(onFilesSelected);

  return (
    <div className="w-full max-w-2xl text-center flex flex-col items-center justify-center h-full p-4 mx-auto">
      <div className="flex flex-col items-center gap-2 mb-8">
        <h2 className="text-4xl font-bold tracking-tight text-[var(--text-primary)]">
          {strings.upload.title}
        </h2>
        <p className="text-[var(--text-muted)]">{strings.upload.subtitle}</p>
      </div>
      
      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`w-full border-2 border-dashed rounded-xl p-16 cursor-pointer transition-all duration-300 flex flex-col items-center gap-4 ${
          isDragOver 
            ? 'bg-[var(--bg-tertiary)] border-[var(--color-primary)]' 
            : 'bg-[var(--bg-secondary)] border-[var(--border-primary)] hover:border-[var(--color-primary)] hover:bg-[var(--bg-tertiary)]'
        }`}
      >
        <div className="p-4 rounded-full border bg-[var(--bg-tertiary)] border-[var(--border-primary)]">
          <UploadCloud className="w-12 h-12 text-[var(--text-muted)]" />
        </div>
        <p className="text-lg font-medium mt-2 text-[var(--text-primary)]">
          {strings.upload.dragDrop}
        </p>
        <div className="flex flex-col items-center w-full mt-2">
          <p className="text-sm mb-4 text-[var(--text-muted)]">{strings.upload.or}</p>
          <button className="btn btn-primary py-3 px-8">
            {strings.upload.selectComputer}
          </button>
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
      <p className="text-xs mt-6 text-[var(--text-muted)]">
        {strings.upload.supportedFormats}
      </p>
    </div>
  );
};
