import { useState, useEffect, useRef, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";

export interface HotelNotification {
  id: number;
  hotel_id: number;
  table_number: string;
  customer_name?: string;
  message: string;
  status: 'pending' | 'acknowledged';
  created_at: string;
  acknowledged_at?: string;
}

export function useHotelAdminNotifications(hotelSlug: string) {
  const [lastNotificationCount, setLastNotificationCount] = useState(0);
  const [activeAlert, setActiveAlert] = useState<HotelNotification | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const beepTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Create beep sound for hotel admin - simple beep beep beep beep for 3 seconds
  const playHotelAdminBeepSound = useCallback(() => {
    // Clear any existing beep timeout
    if (beepTimeoutRef.current) {
      clearTimeout(beepTimeoutRef.current);
    }

    // Initialize audio context if needed
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    
    const audioContext = audioContextRef.current;
    
    // Simple beep pattern: 4 beeps in 3 seconds
    const beepFrequency = 1000; // 1000Hz tone
    const beepDuration = 0.3; // 300ms per beep
    const gapDuration = 0.45; // 450ms gap between beeps
    const totalBeeps = 4;
    
    for (let i = 0; i < totalBeeps; i++) {
      const startTime = audioContext.currentTime + (i * (beepDuration + gapDuration));
      
      // Create oscillator for this beep
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = beepFrequency;
      oscillator.type = 'sine';
      
      // Volume envelope for smooth beep
      gainNode.gain.setValueAtTime(0, startTime);
      gainNode.gain.linearRampToValueAtTime(0.4, startTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + beepDuration);
      
      oscillator.start(startTime);
      oscillator.stop(startTime + beepDuration);
    }
    
    // Set timeout to clear after 3 seconds
    beepTimeoutRef.current = setTimeout(() => {
      // All beeps completed
    }, 3000);
  }, []);

  // Use TanStack Query for polling notifications
  const { data: notificationData, error } = useQuery({
    queryKey: [`/api/hotel/notifications/${hotelSlug}`],
    refetchInterval: 2000, // Poll every 2 seconds
    enabled: !!hotelSlug,
  });

  const notifications = notificationData?.notifications || [];
  const unreadCount = notifications.length;

  // Play sound when new notifications arrive
  useEffect(() => {
    if (notifications.length > lastNotificationCount && lastNotificationCount > 0) {
      const latestNotification = notifications[0]; // Get the most recent notification
      playHotelAdminBeepSound();
      setActiveAlert(latestNotification);
    }
    setLastNotificationCount(notifications.length);
  }, [notifications.length, lastNotificationCount, playHotelAdminBeepSound]);

  const dismissAlert = useCallback(() => {
    setActiveAlert(null);
  }, []);

  return {
    notifications,
    unreadCount,
    activeAlert,
    dismissAlert,
    error,
    playHotelAdminBeepSound
  };
}