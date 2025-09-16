import { useEffect, useState, useCallback } from 'react';

/**
 * Custom hook for accessibility features and WCAG compliance
 * Demonstrates performance optimizations and user experience enhancements
 */

interface AccessibilityState {
  prefersReducedMotion: boolean;
  prefersColorScheme: 'light' | 'dark' | 'no-preference';
  prefersContrast: 'high' | 'low' | 'no-preference';
  fontSize: number;
  isScreenReaderActive: boolean;
  focusTrapActive: boolean;
}

interface AccessibilityActions {
  setFocusTrap: (active: boolean) => void;
  announceToScreenReader: (message: string, priority?: 'polite' | 'assertive') => void;
  increaseFontSize: () => void;
  decreaseFontSize: () => void;
  resetFontSize: () => void;
}

const useAccessibility = (): AccessibilityState & AccessibilityActions => {
  const [state, setState] = useState<AccessibilityState>({
    prefersReducedMotion: false,
    prefersColorScheme: 'no-preference',
    prefersContrast: 'no-preference',
    fontSize: 16,
    isScreenReaderActive: false,
    focusTrapActive: false
  });

  // Detect user preferences on mount
  useEffect(() => {
    const detectPreferences = () => {
      // Detect motion preferences
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      
      // Detect color scheme preferences
      let prefersColorScheme: 'light' | 'dark' | 'no-preference' = 'no-preference';
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        prefersColorScheme = 'dark';
      } else if (window.matchMedia('(prefers-color-scheme: light)').matches) {
        prefersColorScheme = 'light';
      }
      
      // Detect contrast preferences
      let prefersContrast: 'high' | 'low' | 'no-preference' = 'no-preference';
      if (window.matchMedia('(prefers-contrast: high)').matches) {
        prefersContrast = 'high';
      } else if (window.matchMedia('(prefers-contrast: low)').matches) {
        prefersContrast = 'low';
      }

      // Detect screen reader (basic detection)
      const isScreenReaderActive = window.navigator.userAgent.includes('NVDA') ||
                                   window.navigator.userAgent.includes('JAWS') ||
                                   window.navigator.userAgent.includes('SCREENREADER') ||
                                   !!window.speechSynthesis;

      // Get saved font size from localStorage
      const savedFontSize = localStorage.getItem('accessibility-font-size');
      const fontSize = savedFontSize ? parseInt(savedFontSize, 10) : 16;

      setState(prev => ({
        ...prev,
        prefersReducedMotion,
        prefersColorScheme,
        prefersContrast,
        fontSize,
        isScreenReaderActive
      }));

      // Apply font size to document
      document.documentElement.style.setProperty('--base-font-size', `${fontSize}px`);
    };

    detectPreferences();

    // Listen for changes in media queries
    const motionMediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const colorSchemeMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const contrastMediaQuery = window.matchMedia('(prefers-contrast: high)');

    const handleMotionChange = (e: MediaQueryListEvent) => {
      setState(prev => ({ ...prev, prefersReducedMotion: e.matches }));
    };

    const handleColorSchemeChange = (e: MediaQueryListEvent) => {
      setState(prev => ({ 
        ...prev, 
        prefersColorScheme: e.matches ? 'dark' : 'light' 
      }));
    };

    const handleContrastChange = (e: MediaQueryListEvent) => {
      setState(prev => ({ 
        ...prev, 
        prefersContrast: e.matches ? 'high' : 'no-preference' 
      }));
    };

    // Add event listeners (using the modern approach)
    motionMediaQuery.addEventListener('change', handleMotionChange);
    colorSchemeMediaQuery.addEventListener('change', handleColorSchemeChange);
    contrastMediaQuery.addEventListener('change', handleContrastChange);

    // Cleanup
    return () => {
      motionMediaQuery.removeEventListener('change', handleMotionChange);
      colorSchemeMediaQuery.removeEventListener('change', handleColorSchemeChange);
      contrastMediaQuery.removeEventListener('change', handleContrastChange);
    };
  }, []);

  // Apply accessibility preferences to document
  useEffect(() => {
    const root = document.documentElement;

    // Apply reduced motion
    if (state.prefersReducedMotion) {
      root.classList.add('reduce-motion');
      root.style.setProperty('--animation-duration', '0.01ms');
      root.style.setProperty('--transition-duration', '0.01ms');
    } else {
      root.classList.remove('reduce-motion');
      root.style.removeProperty('--animation-duration');
      root.style.removeProperty('--transition-duration');
    }

    // Apply high contrast
    if (state.prefersContrast === 'high') {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }

    // Apply screen reader optimizations
    if (state.isScreenReaderActive) {
      root.classList.add('screen-reader-active');
    } else {
      root.classList.remove('screen-reader-active');
    }
  }, [state.prefersReducedMotion, state.prefersContrast, state.isScreenReaderActive]);

  // Focus trap management
  const setFocusTrap = useCallback((active: boolean) => {
    setState(prev => ({ ...prev, focusTrapActive: active }));
    
    if (active) {
      // Implement focus trap logic
      const focusableElements = document.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      
      const firstElement = focusableElements[0] as HTMLElement;
      const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;
      
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Tab') {
          if (e.shiftKey) {
            if (document.activeElement === firstElement) {
              e.preventDefault();
              lastElement.focus();
            }
          } else {
            if (document.activeElement === lastElement) {
              e.preventDefault();
              firstElement.focus();
            }
          }
        }
      };
      
      document.addEventListener('keydown', handleKeyDown);
      firstElement?.focus();
      
      // Store cleanup function
      (window as any).__focusTrapCleanup = () => {
        document.removeEventListener('keydown', handleKeyDown);
      };
    } else {
      // Clean up focus trap
      if ((window as any).__focusTrapCleanup) {
        (window as any).__focusTrapCleanup();
        delete (window as any).__focusTrapCleanup;
      }
    }
  }, []);

  // Screen reader announcements
  const announceToScreenReader = useCallback((message: string, priority: 'polite' | 'assertive' = 'polite') => {
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', priority);
    announcement.setAttribute('aria-atomic', 'true');
    announcement.className = 'sr-only';
    announcement.textContent = message;
    
    document.body.appendChild(announcement);
    
    // Remove the announcement after it's been read
    setTimeout(() => {
      document.body.removeChild(announcement);
    }, 1000);
  }, []);

  // Font size controls
  const increaseFontSize = useCallback(() => {
    const newSize = Math.min(state.fontSize + 2, 24);
    setState(prev => ({ ...prev, fontSize: newSize }));
    document.documentElement.style.setProperty('--base-font-size', `${newSize}px`);
    localStorage.setItem('accessibility-font-size', newSize.toString());
    announceToScreenReader(`Font size increased to ${newSize} pixels`);
  }, [state.fontSize, announceToScreenReader]);

  const decreaseFontSize = useCallback(() => {
    const newSize = Math.max(state.fontSize - 2, 12);
    setState(prev => ({ ...prev, fontSize: newSize }));
    document.documentElement.style.setProperty('--base-font-size', `${newSize}px`);
    localStorage.setItem('accessibility-font-size', newSize.toString());
    announceToScreenReader(`Font size decreased to ${newSize} pixels`);
  }, [state.fontSize, announceToScreenReader]);

  const resetFontSize = useCallback(() => {
    setState(prev => ({ ...prev, fontSize: 16 }));
    document.documentElement.style.setProperty('--base-font-size', '16px');
    localStorage.setItem('accessibility-font-size', '16');
    announceToScreenReader('Font size reset to default');
  }, [announceToScreenReader]);

  return {
    ...state,
    setFocusTrap,
    announceToScreenReader,
    increaseFontSize,
    decreaseFontSize,
    resetFontSize
  };
};

export default useAccessibility;
