import { useEffect, useState } from 'react';

interface LiquidDrop {
  id: number;
  x: number;
  y: number;
  color: string;
  delay: number;
}

export default function CSSLiquidBackground() {
  const [drops, setDrops] = useState<LiquidDrop[]>([]);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Light rainbow colors for a clean look
  const rainbowColors = [
    'rgb(255, 179, 186)', // Light pink
    'rgb(255, 223, 186)', // Light orange
    'rgb(255, 255, 186)', // Light yellow
    'rgb(186, 255, 201)', // Light green
    'rgb(186, 225, 255)', // Light blue
    'rgb(219, 186, 255)', // Light purple
    'rgb(255, 186, 255)', // Light magenta
  ];

  useEffect(() => {
    let dropId = 0;
    let lastMouseTime = 0;
    
    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now();
      if (now - lastMouseTime < 100) return; // Throttle heavily
      lastMouseTime = now;
      
      setMousePos({ x: e.clientX, y: e.clientY });
      
      // Create new drop
      const newDrop: LiquidDrop = {
        id: dropId++,
        x: e.clientX,
        y: e.clientY,
        color: rainbowColors[Math.floor(Math.random() * rainbowColors.length)],
        delay: 0,
      };
      
      setDrops(prev => {
        const updated = [...prev, newDrop];
        // Keep only recent drops
        return updated.slice(-8);
      });
      
      // Remove drop after animation
      setTimeout(() => {
        setDrops(prev => prev.filter(drop => drop.id !== newDrop.id));
      }, 2000);
    };

    window.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-50 via-white to-gray-50" />
      
      {/* Liquid drops */}
      {drops.map((drop) => (
        <div
          key={drop.id}
          className="absolute rounded-full animate-ping opacity-20"
          style={{
            left: drop.x - 25,
            top: drop.y - 25,
            width: '50px',
            height: '50px',
            backgroundColor: drop.color,
            animationDuration: '2s',
            animationIterationCount: 1,
            filter: 'blur(2px)',
            transform: 'scale(0.5)',
          }}
        />
      ))}
      
      {/* Additional ambient drops for extra effect */}
      {drops.map((drop, index) => (
        <div
          key={`glow-${drop.id}`}
          className="absolute rounded-full animate-pulse opacity-10"
          style={{
            left: drop.x - 40,
            top: drop.y - 40,
            width: '80px',
            height: '80px',
            backgroundColor: drop.color,
            animationDuration: '1.5s',
            animationDelay: `${index * 0.1}s`,
            filter: 'blur(4px)',
          }}
        />
      ))}
    </div>
  );
}