import React, { useState } from 'react';
import { useLibraryLoader } from './hooks/useLibraryLoader';
import { Header } from './components/Header';
import { UploadStep } from './pages/UploadStep';
import { EditStep } from './pages/EditStep';
import { ResultStep } from './pages/ResultStep';
import { AlertTriangle } from 'lucide-react';
import { strings } from './utils/strings';

export const App = () => {
  const { ready, error } = useLibraryLoader();
  const [step, setStep] = useState<'upload' | 'edit' | 'result'>('upload');
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  
  const handleFiles = (files: FileList) => {
    const file = files[0];
    if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
            if(e.target?.result) {
                setOriginalImage(e.target.result as string);
                setStep('edit');
            }
        };
        reader.readAsDataURL(file);
    } else if (file.type === 'application/pdf') {
        const reader = new FileReader();
        reader.onload = async (e) => {
            const typedarray = new Uint8Array(e.target?.result as ArrayBuffer);
            const pdf = await window.pdfjsLib.getDocument(typedarray).promise;
            const page = await pdf.getPage(1);
            const viewport = page.getViewport({ scale: 2.0 });
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            if (context) {
              canvas.height = viewport.height;
              canvas.width = viewport.width;
              await page.render({ canvasContext: context, viewport: viewport }).promise;
              setOriginalImage(canvas.toDataURL());
              setStep('edit');
            }
        };
        reader.readAsArrayBuffer(file);
    }
  };

  if (error) {
    return (
      <div className="h-screen w-full flex items-center justify-center flex-col gap-4 text-center p-4 bg-[var(--bg-primary)]">
        <AlertTriangle className="w-12 h-12 text-[var(--color-danger)]" />
        <p className="text-xl text-[var(--text-primary)]">{error}</p>
        <button onClick={() => window.location.reload()} className="btn btn-primary">{strings.app.reload}</button>
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="h-screen w-full flex items-center justify-center flex-col gap-4 bg-[var(--bg-primary)]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--color-primary)]"></div>
        <p className="text-[var(--text-muted)]">{strings.app.loading}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[var(--bg-primary)]">
      {step === 'upload' && (
        <>
            <Header />
            <div className="flex-grow">
                <UploadStep onFilesSelected={handleFiles} />
            </div>
        </>
      )}

      {step === 'edit' && originalImage && (
        <EditStep 
            imageSrc={originalImage} 
            onCancel={() => setStep('upload')}
            onConfirm={(resImg) => {
                setOriginalImage(resImg);
                setStep('result');
            }}
        />
      )}

      {step === 'result' && originalImage && (
        <ResultStep 
            imageSrc={originalImage}
            onBack={() => setStep('upload')}
            onStartOver={() => { setOriginalImage(null); setStep('upload'); }}
        />
      )}
    </div>
  );
};
