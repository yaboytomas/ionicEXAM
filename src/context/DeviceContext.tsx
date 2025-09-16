import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Geolocation, Position } from '@capacitor/geolocation';
import { Motion } from '@capacitor/motion';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

/**
 * DeviceContext demonstrates device peripherals integration patterns:
 * 1. Hardware Abstraction Layer - Centralized device API management
 * 2. Permission Handling - Graceful permission management
 * 3. Error Boundaries - Robust error handling for device features
 * 4. Platform Detection - Conditional feature availability
 * 5. Performance Optimization - Efficient resource management
 */

interface DeviceContextType {
  // Camera functionality
  takePhoto: () => Promise<string | null>;
  selectPhoto: () => Promise<string | null>;
  
  // Location services
  getCurrentLocation: () => Promise<Position | null>;
  watchLocation: (callback: (position: Position) => void) => () => void;
  
  // Motion sensors
  startMotionTracking: () => Promise<void>;
  stopMotionTracking: () => void;
  motionData: { x: number; y: number; z: number } | null;
  
  // Haptic feedback
  vibrate: (style?: ImpactStyle) => Promise<void>;
  
  // Device capabilities
  capabilities: {
    camera: boolean;
    geolocation: boolean;
    motion: boolean;
    haptics: boolean;
  };
  
  // Permission status
  permissions: {
    camera: 'granted' | 'denied' | 'prompt';
    location: 'granted' | 'denied' | 'prompt';
  };
}

const DeviceContext = createContext<DeviceContextType | undefined>(undefined);

export const DeviceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [motionData, setMotionData] = useState<{ x: number; y: number; z: number } | null>(null);
  const [motionListener, setMotionListener] = useState<any>(null);
  const [capabilities, setCapabilities] = useState({
    camera: false,
    geolocation: false,
    motion: false,
    haptics: false
  });
  const [permissions, setPermissions] = useState<{
    camera: 'granted' | 'denied' | 'prompt';
    location: 'granted' | 'denied' | 'prompt';
  }>({
    camera: 'prompt',
    location: 'prompt'
  });

  // Check device capabilities on mount
  useEffect(() => {
    const checkCapabilities = async () => {
      // Check if running on device vs web
      const isNative = (window as any).Capacitor?.isNativePlatform();
      
      setCapabilities({
        camera: isNative || !!navigator.mediaDevices?.getUserMedia,
        geolocation: 'geolocation' in navigator,
        motion: isNative || 'DeviceMotionEvent' in window,
        haptics: isNative
      });
    };

    checkCapabilities();
  }, []);

  // Camera Functions
  const takePhoto = useCallback(async (): Promise<string | null> => {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera,
      });

      setPermissions(prev => ({ ...prev, camera: 'granted' }));
      return image.dataUrl || null;
    } catch (error) {
      console.error('Camera error:', error);
      setPermissions(prev => ({ ...prev, camera: 'denied' }));
      return null;
    }
  }, []);

  const selectPhoto = useCallback(async (): Promise<string | null> => {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Photos,
      });

      setPermissions(prev => ({ ...prev, camera: 'granted' }));
      return image.dataUrl || null;
    } catch (error) {
      console.error('Photo selection error:', error);
      return null;
    }
  }, []);

  // Location Functions
  const getCurrentLocation = useCallback(async (): Promise<Position | null> => {
    try {
      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000,
      });

      setPermissions(prev => ({ ...prev, location: 'granted' }));
      return position;
    } catch (error) {
      console.error('Geolocation error:', error);
      setPermissions(prev => ({ ...prev, location: 'denied' }));
      return null;
    }
  }, []);

  const watchLocation = useCallback((callback: (position: Position) => void) => {
    let watchId: string | null = null;

    const startWatching = async () => {
      try {
        watchId = await Geolocation.watchPosition(
          {
            enableHighAccuracy: true,
            timeout: 10000,
          },
          (position) => {
            if (position) {
              callback(position);
            }
          }
        );
        setPermissions(prev => ({ ...prev, location: 'granted' }));
      } catch (error) {
        console.error('Location watch error:', error);
        setPermissions(prev => ({ ...prev, location: 'denied' }));
      }
    };

    startWatching();

    // Return cleanup function
    return () => {
      if (watchId) {
        Geolocation.clearWatch({ id: watchId });
      }
    };
  }, []);

  // Motion Functions
  const startMotionTracking = useCallback(async (): Promise<void> => {
    try {
      const listener = await Motion.addListener('accel', (event) => {
        setMotionData({
          x: event.acceleration.x,
          y: event.acceleration.y,
          z: event.acceleration.z
        });
      });

      setMotionListener(listener);
    } catch (error) {
      console.error('Motion tracking error:', error);
    }
  }, []);

  const stopMotionTracking = useCallback(() => {
    if (motionListener) {
      motionListener.remove();
      setMotionListener(null);
      setMotionData(null);
    }
  }, [motionListener]);

  // Haptic Functions
  const vibrate = useCallback(async (style: ImpactStyle = ImpactStyle.Medium): Promise<void> => {
    try {
      await Haptics.impact({ style });
    } catch (error) {
      console.error('Haptics error:', error);
    }
  }, []);

  // Cleanup motion listener on unmount
  useEffect(() => {
    return () => {
      if (motionListener) {
        motionListener.remove();
      }
    };
  }, [motionListener]);

  const value: DeviceContextType = {
    takePhoto,
    selectPhoto,
    getCurrentLocation,
    watchLocation,
    startMotionTracking,
    stopMotionTracking,
    motionData,
    vibrate,
    capabilities,
    permissions
  };

  return <DeviceContext.Provider value={value}>{children}</DeviceContext.Provider>;
};

export const useDevice = (): DeviceContextType => {
  const context = useContext(DeviceContext);
  if (context === undefined) {
    throw new Error('useDevice must be used within a DeviceProvider');
  }
  return context;
};
