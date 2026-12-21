import { useEffect, useRef } from 'react';
import { drawOrangeSliceCanvas } from '../three/textures';

/**
 * Renders our hyper-detailed procedural backlit Valencia orange slice
 * on a crisp high-DPI HTML canvas (zero broken external links!).
 */
export default function OrangeSliceCanvas({ size = 480, seed = 0, className = '', style }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const source = drawOrangeSliceCanvas(size, seed);
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(source, 0, 0);
  }, [size, seed]);

  return (
    <canvas
      ref={ref}
      className={className}
      style={style}
      aria-hidden="true"
    />
  );
}
