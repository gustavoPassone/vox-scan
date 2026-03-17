import { useState, useEffect, useCallback } from 'react';

export const useImageFilters = (imageSrc: string) => {
  const [filter, setFilter] = useState('none');
  const [processedSrc, setProcessedSrc] = useState(imageSrc);
  const [originalMat, setOriginalMat] = useState<any>(null);

  useEffect(() => {
    const img = new Image();
    img.src = imageSrc;
    img.onload = () => {
      if (window.cv) {
        const mat = window.cv.imread(img);
        setOriginalMat(mat);
      }
    };
    return () => {
      if (originalMat && !originalMat.isDeleted()) {
        originalMat.delete();
      }
    };
  }, [imageSrc]);

  const applyFilter = useCallback((type: string, val = 50) => {
    if (!originalMat || !window.cv) return;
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
        
        let rgba = new window.cv.Mat();
        window.cv.cvtColor(res, rgba, window.cv.COLOR_GRAY2RGBA);
        res.delete(); 
        res = rgba;
      } else if (type === 'sharpen') {
        let blurred = new window.cv.Mat();
        window.cv.GaussianBlur(originalMat, blurred, new window.cv.Size(0,0), 3);
        window.cv.addWeighted(originalMat, 1.5, blurred, -0.5, 0, res);
        blurred.delete();
      }

      const cvs = document.createElement('canvas');
      window.cv.imshow(cvs, res);
      setProcessedSrc(cvs.toDataURL());
    } catch(e) { 
      console.error(e); 
    } finally { 
      res.delete(); 
    }
  }, [originalMat]);

  return { filter, processedSrc, applyFilter };
};
