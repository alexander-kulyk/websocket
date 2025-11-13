import React, { useRef, useEffect, useState } from 'react';
import { Socket } from 'socket.io-client';
import { DrawingPoint } from './types';
import './DrawingCanvas.css';

interface DrawingCanvasProps {
  socket: Socket;
}

const DrawingCanvas: React.FC<DrawingCanvasProps> = ({ socket }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#000000');
  const [lineWidth, setLineWidth] = useState(3);

  const colors = ['#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500'];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const resizeCanvas = () => {
      const container = canvas.parentElement;
      if (container) {
        canvas.width = container.clientWidth;
        canvas.height = 400;
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Socket event listeners
    const handleDrawingStart = (data: DrawingPoint) => {
      ctx.beginPath();
      ctx.moveTo(data.x, data.y);
    };

    const handleDrawingDraw = (data: DrawingPoint) => {
      ctx.strokeStyle = data.color;
      ctx.lineWidth = data.lineWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineTo(data.x, data.y);
      ctx.stroke();
    };

    const handleCanvasCleared = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };

    socket.on('drawing-start', handleDrawingStart);
    socket.on('drawing-draw', handleDrawingDraw);
    socket.on('canvas-cleared', handleCanvasCleared);

    // Handle initial drawing data
    socket.on('initial-data', (data) => {
      if (data.drawingData && data.drawingData.length > 0) {
        ctx.beginPath();
        data.drawingData.forEach((point: DrawingPoint, index: number) => {
          if (index === 0) {
            ctx.moveTo(point.x, point.y);
          } else {
            ctx.strokeStyle = point.color;
            ctx.lineWidth = point.lineWidth;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.lineTo(point.x, point.y);
            ctx.stroke();
          }
        });
      }
    });

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      socket.off('drawing-start', handleDrawingStart);
      socket.off('drawing-draw', handleDrawingDraw);
      socket.off('canvas-cleared', handleCanvasCleared);
    };
  }, [socket]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }

    socket.emit('drawing-start', { x, y, color, lineWidth, timestamp: Date.now() });
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.lineTo(x, y);
      ctx.stroke();
    }

    socket.emit('drawing-draw', { x, y, color, lineWidth, timestamp: Date.now() });
  };

  const stopDrawing = () => {
    if (isDrawing) {
      setIsDrawing(false);
      socket.emit('drawing-end');
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    socket.emit('clear-canvas');
  };

  return (
    <div className="drawing-container">
      <div className="drawing-controls">
        <div className="color-palette">
          {colors.map((c) => (
            <button
              key={c}
              className={`color-button ${color === c ? 'selected' : ''}`}
              style={{ backgroundColor: c }}
              onClick={() => setColor(c)}
            />
          ))}
        </div>
        <div className="size-controls">
          <label>Size: </label>
          <input
            type="range"
            min="1"
            max="10"
            value={lineWidth}
            onChange={(e) => setLineWidth(Number(e.target.value))}
          />
          <span>{lineWidth}px</span>
        </div>
        <button className="clear-button" onClick={clearCanvas}>
          Clear Canvas
        </button>
      </div>
      <canvas
        ref={canvasRef}
        className="drawing-canvas"
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
      />
    </div>
  );
};

export default DrawingCanvas;