import React, { useState, useEffect, useRef } from 'react';
import { X, RotateCcw, RotateCw, Check } from 'lucide-react';
import { CONSTANTS, Point } from '../../utils/constants';
import { Logo } from '../../components/Logo';
import { CancelModal } from '../../components/CancelModal';
import { strings } from '../../utils/strings';

interface EditStepProps {
  imageSrc: string;
  initialPoints?: Point[];
  onConfirm: (processedImage: string, points: Point[], rotation: number) => void;
  onCancel: () => void;
}

export const EditStep = ({ imageSrc, initialPoints, onConfirm, onCancel }: EditStepProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loupeRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  
  const [imgObj, setImgObj] = useState<HTMLImageElement | null>(null);
  const [points, setPoints] = useState<Point[]>([]);
  const [rotation, setRotation] = useState(0);
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
  const [canvasDims, setCanvasDims] = useState({ w: 0, h: 0, scale: 1 });
  const [showCancelModal, setShowCancelModal] = useState(false);

  // Load Image
  useEffect(() => {
    const img = new Image();
    img.src = imageSrc;
    img.onload = () => {
      setImgObj(img);
    };
  }, [imageSrc]);

  // Corner Detection (OpenCV)
  const detectCorners = (img: HTMLImageElement) => {
    if (!window.cv) return null;
    let src = null, gray = null, blurred = null, edged = null, contours = null, approx = null;
    try {
      src = window.cv.imread(img);
      gray = new window.cv.Mat();
      window.cv.cvtColor(src, gray, window.cv.COLOR_RGBA2GRAY);
      blurred = new window.cv.Mat();
      window.cv.GaussianBlur(gray, blurred, new window.cv.Size(5, 5), 0, 0, window.cv.BORDER_DEFAULT);
      edged = new window.cv.Mat();
      window.cv.Canny(blurred, edged, 75, 200);

      contours = new window.cv.MatVector();
      const hierarchy = new window.cv.Mat();
      window.cv.findContours(edged, contours, hierarchy, window.cv.RETR_EXTERNAL, window.cv.CHAIN_APPROX_SIMPLE);

      let maxArea = 0;
      let bestPoints = null;

      for (let i = 0; i < contours.size(); ++i) {
        let cnt = contours.get(i);
        let area = window.cv.contourArea(cnt);
        if (area > (src.rows * src.cols) / 10) {
          let peri = window.cv.arcLength(cnt, true);
          approx = new window.cv.Mat();
          window.cv.approxPolyDP(cnt, approx, 0.02 * peri, true);
          if (approx.rows === 4 && area > maxArea) {
            maxArea = area;
            const d = approx.data32S;
            bestPoints = [{x:d[0],y:d[1]}, {x:d[2],y:d[3]}, {x:d[4],y:d[5]}, {x:d[6],y:d[7]}];
          }
          approx.delete();
        }
        cnt.delete();
      }
      
      hierarchy.delete();
      if(contours) contours.delete();
      
      if (bestPoints) {
        // Sort TL, TR, BR, BL
        bestPoints.sort((a: Point, b: Point) => a.y - b.y);
        const top = bestPoints.slice(0,2).sort((a: Point, b: Point) => a.x - b.x);
        const bot = bestPoints.slice(2,4).sort((a: Point, b: Point) => a.x - b.x);
        return [top[0], top[1], bot[1], bot[0]];
      }
      return null;
    } catch (e) {
      console.error(e);
      return null;
    } finally {
      if(src) src.delete(); if(gray) gray.delete(); if(blurred) blurred.delete(); if(edged) edged.delete();
    }
  };

  const calculateDimsAndPoints = (forceReset = false) => {
    if (!imgObj || !wrapperRef.current || !canvasRef.current) return;

    const wrapper = wrapperRef.current;
    const maxWidth = wrapper.clientWidth * 0.95;
    const maxHeight = window.innerHeight * 0.65; // Adjusted slightly for new header

    const isRotated = rotation % 180 !== 0;
    const imgW = isRotated ? imgObj.height : imgObj.width;
    const imgH = isRotated ? imgObj.width : imgObj.height;

    const scale = Math.min(1, maxWidth / imgW, maxHeight / imgH);
    const displayW = imgW * scale;
    const displayH = imgH * scale;

    setCanvasDims({ w: displayW, h: displayH, scale });

    if (points.length === 0 || forceReset) {
      if (initialPoints && !forceReset) {
          setPoints(initialPoints);
      } else {
        const detected = detectCorners(imgObj);
        if (detected) {
            setPoints(detected.map(p => ({ x: p.x * scale, y: p.y * scale })));
        } else {
            const m = 20;
            setPoints([{x:m, y:m}, {x:displayW-m, y:m}, {x:displayW-m, y:displayH-m}, {x:m, y:displayH-m}]);
        }
      }
    }
  };

  // Initialize Canvas & Points
  useEffect(() => {
    calculateDimsAndPoints();
  }, [imgObj, rotation]); // Re-run on rotation

  const handleReset = () => {
    calculateDimsAndPoints(true);
  };

  // Draw Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imgObj || points.length !== 4) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvasDims.w;
    canvas.height = canvasDims.h;

    // Draw Image
    ctx.clearRect(0, 0, canvasDims.w, canvasDims.h);
    ctx.save();
    ctx.translate(canvasDims.w / 2, canvasDims.h / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    const isRotated = rotation % 180 !== 0;
    const drawW = isRotated ? canvasDims.h : canvasDims.w;
    const drawH = isRotated ? canvasDims.w : canvasDims.h;
    ctx.drawImage(imgObj, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    // Overlay
    ctx.fillStyle = CONSTANTS.COLORS.FILL;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    points.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
    ctx.closePath();
    ctx.fill();

    // Lines
    ctx.strokeStyle = CONSTANTS.COLORS.STROKE;
    ctx.lineWidth = CONSTANTS.LINE_WIDTH;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    points.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.closePath();
    ctx.stroke();

    // Points
    points.forEach((p, i) => {
        ctx.fillStyle = CONSTANTS.COLORS.FILL;
        ctx.strokeStyle = i === draggingIdx ? CONSTANTS.COLORS.DRAG : CONSTANTS.COLORS.STROKE;
        ctx.beginPath();
        ctx.arc(p.x, p.y, CONSTANTS.POINT_RADIUS, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    });

  }, [imgObj, points, rotation, canvasDims, draggingIdx]);

  // Interaction Handlers
  const handleStart = (clientX: number, clientY: number) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    // Adjust for canvas scaling vs css size (if any)
    const scaleX = canvasRef.current!.width / rect.width;
    const scaleY = canvasRef.current!.height / rect.height;
    const cvsX = x * scaleX;
    const cvsY = y * scaleY;

    const idx = points.findIndex(p => Math.hypot(p.x - cvsX, p.y - cvsY) < CONSTANTS.CLICK_RADIUS);
    if (idx !== -1) setDraggingIdx(idx);
  };

  const handleMove = (clientX: number, clientY: number) => {
    if (draggingIdx === null || !canvasRef.current) return;
    
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;
    
    const x = Math.max(0, Math.min(canvasDims.w, (clientX - rect.left) * scaleX));
    const y = Math.max(0, Math.min(canvasDims.h, (clientY - rect.top) * scaleY));

    const newPoints = [...points];
    newPoints[draggingIdx] = { x, y };
    setPoints(newPoints);
    updateLoupe(x, y);
  };

  const updateLoupe = (x: number, y: number) => {
    if (!loupeRef.current || !canvasRef.current) return;
    const lCanvas = loupeRef.current;
    const ctx = lCanvas.getContext('2d');
    if (!ctx) return;

    const size = CONSTANTS.LOUPE.SIZE;
    const zoom = CONSTANTS.LOUPE.ZOOM;

    const rect = canvasRef.current.getBoundingClientRect();
    const wrapRect = wrapperRef.current!.getBoundingClientRect();
    
    // Position loupe DOM element
    const visualX = (x / canvasRef.current.width) * rect.width;
    const visualY = (y / canvasRef.current.height) * rect.height;
    
    let top = visualY + rect.top - wrapRect.top - size - 20;
    let left = visualX + rect.left - wrapRect.left + 20;
    
    if (top < 0) top = visualY + rect.top - wrapRect.top + 20;
    if (left + size > wrapRect.width) left = visualX + rect.left - wrapRect.left - size - 20;

    lCanvas.style.display = 'block';
    lCanvas.style.top = `${top}px`;
    lCanvas.style.left = `${left}px`;
    lCanvas.width = size;
    lCanvas.height = size;

    ctx.fillStyle = "white";
    ctx.fillRect(0,0,size,size);
    
    // Draw source
    const sSize = size / zoom;
    ctx.drawImage(canvasRef.current, x - sSize/2, y - sSize/2, sSize, sSize, 0, 0, size, size);

    // Crosshair
    ctx.strokeStyle = "red";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(size/2, 0); ctx.lineTo(size/2, size);
    ctx.moveTo(0, size/2); ctx.lineTo(size, size/2);
    ctx.stroke();
  };

  const processCrop = () => {
      // Logic similar to script.js getWarpedMat
      if(!imgObj) return;
      
      const scale = 1 / canvasDims.scale;
      const origW = imgObj.width;
      const origH = imgObj.height;
      const angle = rotation;

      // De-rotate points to original coordinate space
      const srcCoords = points.map(p => {
          let rx = p.x * scale;
          let ry = p.y * scale;
          let ox, oy;
          if (angle === 0) { ox = rx; oy = ry; }
          else if (angle === 90) { ox = ry; oy = origH - rx; }
          else if (angle === 180) { ox = origW - rx; oy = origH - ry; }
          else if (angle === 270) { ox = origW - ry; oy = rx; }
          else { ox = rx; oy = ry; } 
          return {x: ox, y: oy};
      });

      const dist = (p1: Point, p2: Point) => Math.hypot(p1.x - p2.x, p1.y - p2.y);
      const w = Math.max(dist(srcCoords[0], srcCoords[1]), dist(srcCoords[2], srcCoords[3]));
      const h = Math.max(dist(srcCoords[0], srcCoords[3]), dist(srcCoords[1], srcCoords[2]));

      let src = window.cv.imread(imgObj);
      let srcTri = window.cv.matFromArray(4, 1, window.cv.CV_32FC2, [
          srcCoords[0].x, srcCoords[0].y, srcCoords[1].x, srcCoords[1].y,
          srcCoords[2].x, srcCoords[2].y, srcCoords[3].x, srcCoords[3].y
      ]);
      let dstTri = window.cv.matFromArray(4, 1, window.cv.CV_32FC2, [0,0, w,0, w,h, 0,h]);
      let M = window.cv.getPerspectiveTransform(srcTri, dstTri);
      let dst = new window.cv.Mat();
      window.cv.warpPerspective(src, dst, M, new window.cv.Size(w, h));

      const cvs = document.createElement('canvas');
      window.cv.imshow(cvs, dst);
      
      // Cleanup
      src.delete(); srcTri.delete(); dstTri.delete(); M.delete(); dst.delete();

      onConfirm(cvs.toDataURL(), points, rotation);
  };

  return (
    <div className="w-full h-full flex flex-col bg-[var(--bg-primary)]">
      {/* Header */}
      <div className="flex-shrink-0 w-full flex flex-col bg-[var(--bg-primary)]">
        <div className="flex items-center px-6 py-4 border-b border-[var(--border-primary)]">
          <div className="flex items-center gap-2">
            <Logo className="w-6 h-6" />
            <span className="font-bold text-lg tracking-wide ml-1 text-[var(--text-primary)]">
              {strings.header.title}
            </span>
          </div>
        </div>
        
        {/* Action Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-primary)]">
          <div className="flex items-center gap-2 sm:gap-4">
              <button onClick={() => setShowCancelModal(true)} className="btn-icon flex items-center gap-2 text-sm font-medium">
                <X className="w-4 h-4" /> <span>{strings.edit.cancel}</span>
              </button>
              <button onClick={handleReset} className="btn-icon flex items-center gap-2 text-sm font-medium">
                <RotateCcw className="w-4 h-4" /> <span>{strings.edit.reset}</span>
              </button>
              <button onClick={() => setRotation((r) => (r + 90) % 360)} className="btn-icon flex items-center gap-2 text-sm font-medium">
                <RotateCw className="w-4 h-4" /> <span>{strings.edit.rotate}</span>
              </button>
          </div>
          <button onClick={processCrop} className="btn btn-primary py-2 px-5">
            <Check className="w-4 h-4" /> <span>{strings.edit.finish}</span>
          </button>
        </div>

        {/* Helper Text */}
        <div className="w-full text-center py-3 text-sm text-[var(--text-muted)]">
          {strings.edit.helperText}
        </div>
      </div>

      <div className="flex-grow w-full flex items-center justify-center p-8 overflow-hidden canvas-container">
        <div ref={wrapperRef} className="relative w-full h-full flex items-center justify-center">
             <canvas 
                ref={canvasRef} 
                onMouseDown={e => handleStart(e.clientX, e.clientY)}
                onMouseMove={e => handleMove(e.clientX, e.clientY)}
                onMouseUp={() => { setDraggingIdx(null); if(loupeRef.current) loupeRef.current.style.display = 'none'; }}
                onMouseLeave={() => { setDraggingIdx(null); if(loupeRef.current) loupeRef.current.style.display = 'none'; }}
                onTouchStart={e => handleStart(e.touches[0].clientX, e.touches[0].clientY)}
                onTouchMove={e => handleMove(e.touches[0].clientX, e.touches[0].clientY)}
                onTouchEnd={() => { setDraggingIdx(null); if(loupeRef.current) loupeRef.current.style.display = 'none'; }}
                className="relative z-10 cursor-crosshair shadow-2xl"
             />
             <canvas ref={loupeRef} id="loupe-canvas" style={{ display: 'none' }} />
        </div>
      </div>

      <CancelModal 
        isOpen={showCancelModal} 
        onConfirm={onCancel} 
        onCancel={() => setShowCancelModal(false)} 
      />
    </div>
  );
};
