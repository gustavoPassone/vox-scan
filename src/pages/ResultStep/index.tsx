import React from 'react';
import { Sparkles, Download, FileText } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { useImageFilters } from '../../hooks/useImageFilters';
import { strings } from '../../utils/strings';

interface ResultStepProps {
  imageSrc: string;
  onBack: () => void;
  onStartOver: () => void;
}

export const ResultStep = ({ imageSrc, onBack, onStartOver }: ResultStepProps) => {
  const { filter, processedSrc, applyFilter } = useImageFilters(imageSrc);

  const handleDownload = (fmt: 'png' | 'pdf') => {
      if (fmt === 'png') {
          const a = document.createElement('a');
          a.href = processedSrc;
          a.download = 'voxscan-doc.png';
          a.click();
      } else {
          const img = new Image();
          img.src = processedSrc;
          img.onload = () => {
            const pdf = new jsPDF({ orientation: img.width > img.height ? 'l' : 'p', unit: 'px', format: [img.width, img.height] });
            pdf.addImage(processedSrc, 'PNG', 0, 0, img.width, img.height);
            pdf.save('voxscan-doc.pdf');
          };
      }
  };

  return (
    <div className="w-full h-full flex flex-col lg:flex-row">
        <div className="flex-grow flex items-center justify-center p-4 border-b lg:border-r bg-[var(--bg-primary)] border-[var(--border-primary)]">
            <img src={processedSrc} className="max-w-full max-h-[80vh] shadow-lg border border-[var(--border-primary)]" alt="Processed document" />
        </div>
        <div className="w-full lg:w-80 p-6 flex flex-col gap-6 overflow-y-auto bg-[var(--bg-secondary)]">
            <h2 className="text-xl font-bold text-[var(--text-primary)]">{strings.result.filters}</h2>
            <div className="grid grid-cols-2 gap-2">
                <button onClick={() => applyFilter('magic')} className={`btn-filter ${filter==='magic'?'active':''}`}><Sparkles className="w-4 h-4"/> {strings.result.filterMagic}</button>
                <button onClick={() => applyFilter('none')} className={`btn-filter ${filter==='none'?'active':''}`}>{strings.result.filterNormal}</button>
                <button onClick={() => applyFilter('bw')} className={`btn-filter ${filter==='bw'?'active':''}`}>{strings.result.filterBW}</button>
                <button onClick={() => applyFilter('sharpen')} className={`btn-filter ${filter==='sharpen'?'active':''}`}>{strings.result.filterSharpen}</button>
            </div>
            
            <div className="mt-auto flex flex-col gap-3">
                <button onClick={() => handleDownload('png')} className="btn btn-primary w-full"><Download className="w-5 h-5" /> {strings.result.downloadPng}</button>
                <button onClick={() => handleDownload('pdf')} className="btn btn-secondary w-full"><FileText className="w-5 h-5" /> {strings.result.downloadPdf}</button>
                <button onClick={onBack} className="text-sm text-center mt-2 transition-colors text-[var(--text-muted)] hover:text-[var(--text-primary)]">{strings.result.editAgain}</button>
                <button onClick={onStartOver} className="text-sm text-center transition-colors text-[var(--text-muted)] hover:text-[var(--text-primary)]">{strings.result.newFile}</button>
            </div>
        </div>
    </div>
  );
};
