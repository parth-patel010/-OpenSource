import { useEffect, useRef, useState } from 'react';

interface LiquidDrop {
  x: number;
  y: number;
  size: number;
  opacity: number;
  color: string;
  life: number;
  maxLife: number;
  vx: number;
  vy: number;
}

export default function InteractiveLiquidBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const dropsRef = useRef<LiquidDrop[]>([]);
  
  // Light rainbow colors for a clean look
  const rainbowColors = [
    'rgba(255, 179, 186, 0.15)', // Light pink
    'rgba(255, 223, 186, 0.15)', // Light orange
    'rgba(255, 255, 186, 0.15)', // Light yellow
    'rgba(186, 255, 201, 0.15)', // Light green
    'rgba(186, 225, 255, 0.15)', // Light blue
    'rgba(219, 186, 255, 0.15)', // Light purple
    'rgba(255, 186, 255, 0.15)', // Light magenta
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const updateCanvasSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);

    // Mouse move handler with throttling for better performance
    let lastMouseTime = 0;
    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now();
      if (now - lastMouseTime < 50) return; // Throttle to ~20fps for better performance
      lastMouseTime = now;
      
      setMousePos({ x: e.clientX, y: e.clientY });
      
      // Create fewer drops for better performance
      if (dropsRef.current.length < 50) { // Limit total drops
        for (let i = 0; i < 2; i++) { // Reduced from 4 to 2
          const angle = (Math.PI * 2 / 2) * i + Math.random() * 0.5;
          const distance = Math.random() * 40 + 10;
          
          dropsRef.current.push({
            x: e.clientX + Math.cos(angle) * distance,
            y: e.clientY + Math.sin(angle) * distance,
            size: Math.random() * 25 + 15,
            opacity: 0.6,
            color: rainbowColors[Math.floor(Math.random() * rainbowColors.length)],
            life: 0,
            maxLife: Math.random() * 80 + 40, // Shorter lifespan
            vx: (Math.random() - 0.5) * 1,
            vy: (Math.random() - 0.5) * 1,
          });
        }
      }
    };

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Update and draw drops
      dropsRef.current = dropsRef.current.filter(drop => {
        drop.life++;
        drop.x += drop.vx;
        drop.y += drop.vy;
        
        // Fade out over time
        drop.opacity = Math.max(0, 0.6 * (1 - drop.life / drop.maxLife));
        
        // Grow and shrink
        const sizeMultiplier = Math.sin((drop.life / drop.maxLife) * Math.PI);
        const currentSize = Math.max(1, drop.size * sizeMultiplier);
        
        // Create gradient only if size is valid
        if (currentSize <= 0) return drop.life < drop.maxLife;
        
        const gradient = ctx.createRadialGradient(
          drop.x, drop.y, 0,
          drop.x, drop.y, currentSize
        );
        
        gradient.addColorStop(0, drop.color);
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        
        // Draw drop
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = gradient;
        ctx.globalAlpha = drop.opacity;
        ctx.beginPath();
        ctx.arc(drop.x, drop.y, currentSize, 0, Math.PI * 2);
        ctx.fill();
        
        // Simple glow effect - reduced complexity
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = drop.opacity * 0.3;
        ctx.beginPath();
        ctx.arc(drop.x, drop.y, currentSize * 1.2, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        
        return drop.life < drop.maxLife;
      });
      
      // Reset canvas state
      ctx.globalCompositeOperation = 'source-over';
      
      // Limit number of drops for better performance
      if (dropsRef.current.length > 30) {
        dropsRef.current = dropsRef.current.slice(-30);
      }
      
      animationRef.current = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', handleMouseMove);
    animate();

    return () => {
      window.removeEventListener('resize', updateCanvasSize);
      window.removeEventListener('mousemove', handleMouseMove);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{
        background: 'linear-gradient(135deg, #fafafa 0%, #f8f9fa 100%)',
      }}
    />
  );
}