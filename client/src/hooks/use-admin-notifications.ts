import { useState, useEffect, useRef, useCallback } from "react";

export interface AdminNotification {
  id: string;
  hotelSlug: string;
  message: string;
  type: string;
  timestamp: string;
  isNew: boolean;
}

export function useAdminNotifications() {
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [hasNewNotifications, setHasNewNotifications] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const beepTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Create beep sound using Web Audio API
  const playAdminBeepSound = useCallback(() => {
    // Clear any existing beep timeout
    if (beepTimeoutRef.current) {
      clearTimeout(beepTimeoutRef.current);
    }

    // Initialize audio context if needed
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    
    const audioContext = audioContextRef.current;
    
    // Create a sequence of admin notification beeps (different from customer beeps)
    const beepSequence = [
      { frequency: 1000, duration: 300 },
      { frequency: 800, duration: 300 },
      { frequency: 1000, duration: 300 },
      { frequency: 800, duration: 300 },
      { frequency: 1000, duration: 300 },
    ];
    
    let currentTime = 0;
    
    const playBeepSequence = () => {
      beepSequence.forEach((beep, index) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = beep.frequency;
        oscillator.type = 'sine';
        
        const startTime = audioContext.currentTime + currentTime;
        
        // Set volume envelope
        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(0.2, startTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + beep.duration / 1000);
        
        oscillator.start(startTime);
        oscillator.stop(startTime + beep.duration / 1000);
        
        currentTime += (beep.duration + 200) / 1000; // Add gap between beeps
      });
    };

    // Play beep sequence for 5 seconds
    playBeepSequence();
    
    // Set timeout to stop after 5 seconds
    beepTimeoutRef.current = setTimeout(() => {
      // Beep sequence will naturally stop after all oscillators complete
    }, 5000);
  }, []);

  // Poll for new notifications (in a real app, you'd use WebSockets)
  useEffect(() => {
    const checkForNotifications = async () => {
      try {
        const response = await fetch('/api/admin/notifications', {
          credentials: 'include'
        });
        
        if (response.ok) {
          const data = await response.json();
          const newNotifications = data.notifications || [];
          
          // Check if there are any new notifications
          const hasNew = newNotifications.some((notif: AdminNotification) => 
            !notifications.find(existing => existing.id === notif.id)
          );
          
          if (hasNew && notifications.length > 0) {
            // Play beep sound for new notifications
            playAdminBeepSound();
            setHasNewNotifications(true);
          }
          
          setNotifications(newNotifications);
        }
      } catch (error) {
        console.error('Failed to fetch admin notifications:', error);
      }
    };

    // Check immediately and then every 3 seconds
    checkForNotifications();
    const interval = setInterval(checkForNotifications, 30000); // Check every 30 seconds instead of 3

    return () => {
      clearInterval(interval);
      if (beepTimeoutRef.current) {
        clearTimeout(beepTimeoutRef.current);
      }
    };
  }, [notifications.length, playAdminBeepSound]);

  const markAsRead = useCallback((notificationId: string) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId 
          ? { ...notif, isNew: false }
          : notif
      )
    );
  }, []);

  const clearNewFlag = useCallback(() => {
    setHasNewNotifications(false);
  }, []);

  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
    setHasNewNotifications(false);
  }, []);

  return {
    notifications,
    hasNewNotifications,
    markAsRead,
    clearNewFlag,
    clearAllNotifications
  };
}