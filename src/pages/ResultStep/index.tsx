import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Download, FileText } from 'lucide-react';
import { jsPDF } from 'jspdf';

interface ResultStepProps {
  imageSrc: string;
  onBack: () => void;
  onStartOver: () => void;
}

export const ResultStep = ({ imageSrc, onBack, onStartOver }: ResultStepProps) => {
  const [filter, setFilter] = useState('none');
  const [processedSrc, setProcessedSrc] = useState(imageSrc);
  const [originalMat, setOriginalMat] = useState<any>(null); // Keep cv.Mat reference
  
  // Init Mat
  useEffect(() => {
    const img = new Image();
    img.src = imageSrc;
    img.onload = () => {
        const mat = window.cv.imread(img);
        setOriginalMat(mat);
    };
    return () => {
        if(originalMat && !originalMat.isDeleted()) originalMat.delete();
    };
  }, [imageSrc]);

  const applyFilter = (type: string, val = 50) => {
    if (!originalMat) return;
    setFilter(type);
    
    let res = new window.cv.Mat();
    try {
        if (type === 'none') {
            originalMat.copyTo(res);
        } else if (type === 'magic' || type === 'bw') {
            let gray = new window.cv.Mat();
            window.cv.cvtColor(originalMat, gray, window.cv.COLOR_RGBA2GRAY);
            const C = type === 'magic' ? 4 : (15 - (val/100)*20);
            window.cv.adaptiveThreshold(gray, res, 255, window.cv.ADAPTIVE_THRESH_GAUSSIAN_C, window.cv.THRESH_BINARY, 11, C);
            gray.delete();
            // Convert back to RGBA
            let rgba = new window.cv.Mat();
            window.cv.cvtColor(res, rgba, window.cv.COLOR_GRAY2RGBA);
            res.delete(); res = rgba;
        } else if (type === 'sharpen') {
            let blurred = new window.cv.Mat();
            window.cv.GaussianBlur(originalMat, blurred, new window.cv.Size(0,0), 3);
            window.cv.addWeighted(originalMat, 1.5, blurred, -0.5, 0, res);
            blurred.delete();
        }

        const cvs = document.createElement('canvas');
        window.cv.imshow(cvs, res);
        setProcessedSrc(cvs.toDataURL());
    } catch(e) { console.error(e); }
    finally { res.delete(); }
  };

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
        <div className="flex-grow bg-[#010409] flex items-center justify-center p-4 border-b lg:border-r border-[#30363D]">
            <img src={processedSrc} className="max-w-full max-h-[80vh] shadow-lg border border-[#30363D]" alt="Processed document" />
        </div>
        <div className="w-full lg:w-80 bg-[#0D1117] p-6 flex flex-col gap-6 overflow-y-auto">
            <h2 className="text-xl font-bold text-white">Filtros</h2>
            <div className="grid grid-cols-2 gap-2">
                <button onClick={() => applyFilter('magic')} className={`btn-filter ${filter==='magic'?'active':''}`}><Sparkles className="w-4 h-4"/> Mágico</button>
                <button onClick={() => applyFilter('none')} className={`btn-filter ${filter==='none'?'active':''}`}>Normal</button>
                <button onClick={() => applyFilter('bw')} className={`btn-filter ${filter==='bw'?'active':''}`}>P&B</button>
                <button onClick={() => applyFilter('sharpen')} className={`btn-filter ${filter==='sharpen'?'active':''}`}>Nitidez</button>
            </div>
            
            <div className="mt-auto flex flex-col gap-3">
                <button onClick={() => handleDownload('png')} className="btn btn-primary w-full"><Download className="w-5 h-5" /> Baixar PNG</button>
                <button onClick={() => handleDownload('pdf')} className="btn btn-secondary w-full"><FileText className="w-5 h-5" /> Baixar PDF</button>
                <button onClick={onBack} className="text-sm text-[#8B949E] hover:text-white text-center mt-2">Editar Novamente</button>
                <button onClick={onStartOver} className="text-sm text-[#8B949E] hover:text-white text-center">Novo Arquivo</button>
            </div>
        </div>
    </div>
  );
};
