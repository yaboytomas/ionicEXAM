import React from 'react';
import {
  IonButton,
  IonIcon,
  IonPopover,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonToggle,
  IonRange
} from '@ionic/react';
import {
  accessibilityOutline,
  textOutline,
  contrastOutline,
  eyeOutline,
  volumeHighOutline
} from 'ionicons/icons';
import useAccessibility from '../../hooks/useAccessibility';
import './AccessibilityToolbar.css';

/**
 * AccessibilityToolbar - WCAG Compliance Component
 * Demonstrates accessibility features following WCAG guidelines:
 * 1. Keyboard navigation support
 * 2. Screen reader compatibility
 * 3. High contrast mode
 * 4. Font size adjustments
 * 5. Motion reduction controls
 */

const AccessibilityToolbar: React.FC = () => {
  const {
    prefersReducedMotion,
    prefersContrast,
    fontSize,
    isScreenReaderActive,
    announceToScreenReader,
    increaseFontSize,
    decreaseFontSize,
    resetFontSize
  } = useAccessibility();

  const [showPopover, setShowPopover] = React.useState(false);
  const [popoverEvent, setPopoverEvent] = React.useState<Event | undefined>(undefined);

  const handleToolbarClick = (e: React.MouseEvent) => {
    setPopoverEvent(e.nativeEvent);
    setShowPopover(true);
    announceToScreenReader('Opciones de accesibilidad abiertas');
  };

  const handleToggleHighContrast = () => {
    const root = document.documentElement;
    const isHighContrast = root.classList.contains('high-contrast');
    
    if (isHighContrast) {
      root.classList.remove('high-contrast');
      announceToScreenReader('Modo de alto contraste deshabilitado');
    } else {
      root.classList.add('high-contrast');
      announceToScreenReader('Modo de alto contraste habilitado');
    }
  };

  const handleToggleReducedMotion = () => {
    const root = document.documentElement;
    const hasReducedMotion = root.classList.contains('reduce-motion');
    
    if (hasReducedMotion) {
      root.classList.remove('reduce-motion');
      root.style.removeProperty('--animation-duration');
      root.style.removeProperty('--transition-duration');
      announceToScreenReader('Animaciones habilitadas');
    } else {
      root.classList.add('reduce-motion');
      root.style.setProperty('--animation-duration', '0.01ms');
      root.style.setProperty('--transition-duration', '0.01ms');
      announceToScreenReader('Animaciones reducidas');
    }
  };

  const handleSkipToMain = () => {
    const mainContent = document.querySelector('main') || document.querySelector('ion-content');
    if (mainContent) {
      (mainContent as HTMLElement).focus();
      announceToScreenReader('Se saltó al contenido principal');
    }
  };

  return (
    <>
      {/* Skip Link - Hidden until focused */}
      <button
      className="accessibility-toolbar__skip-link"
      onClick={handleSkipToMain}
      onFocus={() => announceToScreenReader('Enlace para saltar al contenido principal enfocado')}
    >
      Saltar al contenido principal
    </button>

      {/* Accessibility Toolbar Button */}
      <IonButton
        className="accessibility-toolbar__button"
        fill="clear"
        size="small"
        onClick={handleToolbarClick}
        aria-label="Abrir opciones de accesibilidad"
        aria-expanded={showPopover}
        aria-haspopup="true"
      >
        <IonIcon icon={accessibilityOutline} />
      </IonButton>

      {/* Accessibility Options Popover */}
      <IonPopover
        isOpen={showPopover}
        event={popoverEvent}
        onDidDismiss={() => setShowPopover(false)}
        showBackdrop={true}
        dismissOnSelect={false}
      >
        <IonContent className="accessibility-toolbar__popover">
          <div className="accessibility-toolbar__header">
            <h3>Opciones de Accesibilidad</h3>
          </div>

          <IonList>
            {/* Font Size Controls */}
            <IonItem>
              <IonIcon icon={textOutline} slot="start" />
              <IonLabel>
                <h3>Tamaño de Fuente</h3>
                <p>Tamaño actual: {fontSize}px</p>
              </IonLabel>
            </IonItem>

            <IonItem>
              <div className="accessibility-toolbar__font-controls">
                <IonButton
                  size="small"
                  fill="outline"
                  onClick={decreaseFontSize}
                  aria-label="Reducir tamaño de fuente"
                >
                  A-
                </IonButton>
                <IonButton
                  size="small"
                  fill="outline"
                  onClick={resetFontSize}
                  aria-label="Restablecer tamaño de fuente predeterminado"
                >
                  Restablecer
                </IonButton>
                <IonButton
                  size="small"
                  fill="outline"
                  onClick={increaseFontSize}
                  aria-label="Aumentar tamaño de fuente"
                >
                  A+
                </IonButton>
              </div>
            </IonItem>

            {/* High Contrast Toggle */}
            <IonItem>
              <IonIcon icon={contrastOutline} slot="start" />
              <IonLabel>
                <h3>Alto Contraste</h3>
                <p>Mejorar la visibilidad del texto</p>
              </IonLabel>
              <IonToggle
                checked={prefersContrast === 'high'}
                onIonChange={handleToggleHighContrast}
                aria-label="Alternar modo de alto contraste"
              />
            </IonItem>

            {/* Reduced Motion Toggle */}
            <IonItem>
              <IonIcon icon={eyeOutline} slot="start" />
              <IonLabel>
                <h3>Reducir Movimiento</h3>
                <p>Minimizar animaciones</p>
              </IonLabel>
              <IonToggle
                checked={prefersReducedMotion}
                onIonChange={handleToggleReducedMotion}
                aria-label="Alternar movimiento reducido"
              />
            </IonItem>

            {/* Screen Reader Status */}
            {isScreenReaderActive && (
              <IonItem>
                <IonIcon icon={volumeHighOutline} slot="start" />
                <IonLabel>
                  <h3>Lector de Pantalla Activo</h3>
                  <p>Soporte mejorado habilitado</p>
                </IonLabel>
              </IonItem>
            )}

            {/* Quick Actions */}
            <IonItem>
              <IonLabel>
                <h3>Acciones Rápidas</h3>
              </IonLabel>
            </IonItem>

            <IonItem button onClick={handleSkipToMain}>
              <IonLabel>
                <h4>Saltar al Contenido Principal</h4>
                <p>Ir al área de contenido principal</p>
              </IonLabel>
            </IonItem>

            <IonItem button onClick={() => {
              const firstInput = document.querySelector('input, button, select, textarea');
              if (firstInput) {
                (firstInput as HTMLElement).focus();
                announceToScreenReader('Enfocado en el primer elemento interactivo');
              }
            }}>
              <IonLabel>
                <h4>Enfocar Primer Elemento</h4>
                <p>Ir al primer elemento interactivo</p>
              </IonLabel>
            </IonItem>
          </IonList>

          {/* Keyboard Shortcuts Info */}
          <div className="accessibility-toolbar__shortcuts">
            <h4>Atajos de Teclado</h4>
            <ul>
              <li><kbd>Tab</kbd> - Navegar hacia adelante</li>
              <li><kbd>Shift + Tab</kbd> - Navegar hacia atrás</li>
              <li><kbd>Enter</kbd> o <kbd>Espacio</kbd> - Activar botones</li>
              <li><kbd>Esc</kbd> - Cerrar diálogos/menús</li>
              <li><kbd>Flechas</kbd> - Navegar listas/menús</li>
            </ul>
          </div>
        </IonContent>
      </IonPopover>
    </>
  );
};

export default AccessibilityToolbar;
