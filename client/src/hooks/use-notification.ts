import { useState, useRef, useCallback } from "react";

export interface NotificationHook {
  sendNotification: (tableNumber: string) => void;
  isOnCooldown: boolean;
  timeLeft: number;
}

export function useNotification(hotelSlug: string): NotificationHook {
  const [isOnCooldown, setIsOnCooldown] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const cooldownIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Create beep sound using Web Audio API
  const playBeepSound = useCallback(() => {
    // Initialize audio context if needed
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    
    const audioContext = audioContextRef.current;
    
    // Create a sequence of beeps
    const beepSequence = [
      { frequency: 800, duration: 200 },
      { frequency: 600, duration: 200 },
      { frequency: 800, duration: 200 },
      { frequency: 600, duration: 200 },
    ];
    
    let startTime = audioContext.currentTime;
    
    beepSequence.forEach((beep, index) => {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = beep.frequency;
      oscillator.type = 'sine';
      
      // Set volume envelope
      gainNode.gain.setValueAtTime(0, startTime);
      gainNode.gain.linearRampToValueAtTime(0.3, startTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + beep.duration / 1000);
      
      oscillator.start(startTime);
      oscillator.stop(startTime + beep.duration / 1000);
      
      startTime += (beep.duration + 100) / 1000; // Add small gap between beeps
    });
  }, []);

  const sendNotification = useCallback(async (tableNumber: string) => {
    if (isOnCooldown) return;

    try {
      // Send notification to backend
      const response = await fetch('/api/notifications/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          hotelSlug,
          message: `Staff assistance requested for Table ${tableNumber}`,
          type: 'staff_alert',
          tableNumber
        }),
      });

      if (response.ok) {
        // Start 10-second cooldown (no beep sound here)
        setIsOnCooldown(true);
        setTimeLeft(10);
        
        cooldownIntervalRef.current = setInterval(() => {
          setTimeLeft((prev) => {
            if (prev <= 1) {
              setIsOnCooldown(false);
              if (cooldownIntervalRef.current) {
                clearInterval(cooldownIntervalRef.current);
                cooldownIntervalRef.current = null;
              }
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }
    } catch (error) {
      console.error('Failed to send notification:', error);
    }
  }, [hotelSlug, isOnCooldown]);

  return {
    sendNotification,
    isOnCooldown,
    timeLeft,
  };
}