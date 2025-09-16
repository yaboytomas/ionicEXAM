import { useEffect, useCallback, useRef, useState } from 'react';

/**
 * Performance optimization hook
 * Demonstrates performance monitoring and optimization techniques
 */

interface PerformanceMetrics {
  renderTime: number;
  memoryUsage: number;
  isSlowDevice: boolean;
  networkStatus: 'online' | 'offline' | 'slow';
}

interface PerformanceOptimizations {
  enableVirtualization: boolean;
  enableImageLazyLoading: boolean;
  enableDataPagination: boolean;
  enableCaching: boolean;
}

const usePerformance = () => {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    renderTime: 0,
    memoryUsage: 0,
    isSlowDevice: false,
    networkStatus: 'online'
  });

  const [optimizations, setOptimizations] = useState<PerformanceOptimizations>({
    enableVirtualization: false,
    enableImageLazyLoading: true,
    enableDataPagination: true,
    enableCaching: true
  });

  const renderStartTime = useRef<number>(0);
  const performanceObserver = useRef<PerformanceObserver | null>(null);

  // Monitor render performance
  const measureRenderTime = useCallback(() => {
    renderStartTime.current = performance.now();
    
    // Use requestAnimationFrame to measure actual render time
    requestAnimationFrame(() => {
      const renderTime = performance.now() - renderStartTime.current;
      setMetrics(prev => ({ ...prev, renderTime }));
    });
  }, []);

  // Monitor memory usage
  const measureMemoryUsage = useCallback(() => {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      const memoryUsage = memory.usedJSHeapSize / 1024 / 1024; // MB
      setMetrics(prev => ({ ...prev, memoryUsage }));
    }
  }, []);

  // Detect slow devices
  const detectSlowDevice = useCallback(() => {
    const hardwareConcurrency = navigator.hardwareConcurrency || 1;
    const isSlowDevice = hardwareConcurrency <= 2;
    setMetrics(prev => ({ ...prev, isSlowDevice }));
    
    if (isSlowDevice) {
      setOptimizations(prev => ({
        ...prev,
        enableVirtualization: true,
        enableDataPagination: true
      }));
    }
  }, []);

  // Monitor network status
  const monitorNetworkStatus = useCallback(() => {
    const updateNetworkStatus = () => {
      if (!navigator.onLine) {
        setMetrics(prev => ({ ...prev, networkStatus: 'offline' }));
        return;
      }

      // Check connection speed if available
      if ('connection' in navigator) {
        const connection = (navigator as any).connection;
        const slowConnections = ['slow-2g', '2g', '3g'];
        const networkStatus = slowConnections.includes(connection.effectiveType) ? 'slow' : 'online';
        setMetrics(prev => ({ ...prev, networkStatus }));
        
        if (networkStatus === 'slow') {
          setOptimizations(prev => ({
            ...prev,
            enableImageLazyLoading: true,
            enableCaching: true
          }));
        }
      } else {
        setMetrics(prev => ({ ...prev, networkStatus: 'online' }));
      }
    };

    updateNetworkStatus();
    window.addEventListener('online', updateNetworkStatus);
    window.addEventListener('offline', updateNetworkStatus);
    
    if ('connection' in navigator) {
      (navigator as any).connection.addEventListener('change', updateNetworkStatus);
    }

    return () => {
      window.removeEventListener('online', updateNetworkStatus);
      window.removeEventListener('offline', updateNetworkStatus);
      if ('connection' in navigator) {
        (navigator as any).connection.removeEventListener('change', updateNetworkStatus);
      }
    };
  }, []);

  // Performance Observer for Web Vitals
  const initPerformanceObserver = useCallback(() => {
    if ('PerformanceObserver' in window) {
      performanceObserver.current = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        
        entries.forEach((entry) => {
          // Log performance entries for debugging
          console.log('Performance Entry:', {
            name: entry.name,
            type: entry.entryType,
            startTime: entry.startTime,
            duration: entry.duration
          });
        });
      });

      try {
        performanceObserver.current.observe({ 
          entryTypes: ['measure', 'navigation', 'paint'] 
        });
      } catch (error) {
        console.warn('Performance Observer not fully supported:', error);
      }
    }
  }, []);

  // Debounced performance monitoring
  const debouncedPerformanceCheck = useCallback(() => {
    const timeoutId = setTimeout(() => {
      measureRenderTime();
      measureMemoryUsage();
    }, 100);

    return () => clearTimeout(timeoutId);
  }, [measureRenderTime, measureMemoryUsage]);

  // Image lazy loading optimization
  const observeImageLazyLoading = useCallback(() => {
    if (!optimizations.enableImageLazyLoading || !('IntersectionObserver' in window)) {
      return;
    }

    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target as HTMLImageElement;
          const src = img.dataset.src;
          
          if (src) {
            img.src = src;
            img.removeAttribute('data-src');
            imageObserver.unobserve(img);
          }
        }
      });
    });

    // Observe all images with data-src attribute
    const lazyImages = document.querySelectorAll('img[data-src]');
    lazyImages.forEach((img) => imageObserver.observe(img));

    return () => {
      lazyImages.forEach((img) => imageObserver.unobserve(img));
    };
  }, [optimizations.enableImageLazyLoading]);

  // Virtual scrolling helper
  const calculateVirtualScrollItems = useCallback((
    containerHeight: number,
    itemHeight: number,
    totalItems: number,
    scrollTop: number = 0
  ) => {
    if (!optimizations.enableVirtualization) {
      return { startIndex: 0, endIndex: totalItems - 1, visibleItems: totalItems };
    }

    const visibleItems = Math.ceil(containerHeight / itemHeight);
    const startIndex = Math.floor(scrollTop / itemHeight);
    const endIndex = Math.min(startIndex + visibleItems + 2, totalItems - 1); // +2 for buffer

    return { startIndex, endIndex, visibleItems };
  }, [optimizations.enableVirtualization]);

  // Performance mark helpers
  const markStart = useCallback((name: string) => {
    if ('performance' in window && performance.mark) {
      performance.mark(`${name}-start`);
    }
  }, []);

  const markEnd = useCallback((name: string) => {
    if ('performance' in window && performance.mark && performance.measure) {
      performance.mark(`${name}-end`);
      performance.measure(name, `${name}-start`, `${name}-end`);
    }
  }, []);

  // Initialize performance monitoring
  useEffect(() => {
    detectSlowDevice();
    initPerformanceObserver();
    const cleanupNetwork = monitorNetworkStatus();
    
    // Start performance monitoring
    const cleanupPerformance = debouncedPerformanceCheck();
    
    // Cleanup
    return () => {
      cleanupNetwork();
      cleanupPerformance();
      
      if (performanceObserver.current) {
        performanceObserver.current.disconnect();
      }
    };
  }, [detectSlowDevice, initPerformanceObserver, monitorNetworkStatus, debouncedPerformanceCheck]);

  // Setup image lazy loading observer
  useEffect(() => {
    const cleanup = observeImageLazyLoading();
    return cleanup;
  }, [observeImageLazyLoading]);

  return {
    metrics,
    optimizations,
    setOptimizations,
    measureRenderTime,
    calculateVirtualScrollItems,
    markStart,
    markEnd
  };
};

export default usePerformance;
