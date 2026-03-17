import { useState, useEffect } from "react";

export const useLibraryLoader = () => {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let timeout: number;
    let attempts = 0;
    const maxAttempts = 100; // 10 seconds approx

    const checkLibraries = () => {
      // Check if critical globals exist
      const cvLoaded = window.cv && window.cv.Mat;
      const pdfLoaded = !!window.pdfjsLib;
      
      if (cvLoaded && pdfLoaded) {
        setReady(true);
      } else {
        attempts++;
        if (attempts > maxAttempts) {
          setError("Tempo limite excedido ao carregar bibliotecas. Verifique sua conexão.");
        } else {
          timeout = window.setTimeout(checkLibraries, 100);
        }
      }
    };

    checkLibraries();
    return () => window.clearTimeout(timeout);
  }, []);

  return { ready, error };
};
