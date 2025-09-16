import React, { useState, useCallback } from 'react';
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonItem,
  IonLabel,
  IonToggle,
  IonSelect,
  IonSelectOption,
  IonIcon,
  IonList,
  IonButton,
  IonAlert,
  IonToast,
  IonRange,
  IonNote
} from '@ionic/react';
import {
  notificationsOutline,
  moonOutline,
  languageOutline,
  volumeHighOutline,
  phonePortraitOutline,
  shieldCheckmarkOutline,
  trashOutline,
  downloadOutline,
  cloudUploadOutline,
  refreshOutline
} from 'ionicons/icons';
import { useAuth } from '../context/AuthContext';
import { useEvents } from '../context/EventContext';
import { useDevice } from '../context/DeviceContext';
import { Preferences } from '@capacitor/preferences';
import CustomButton from '../components/common/CustomButton';
import { useHistory } from 'react-router-dom';
import './Settings.css';

/**
 * Settings Page - Demonstrates User Preferences Management:
 * 1. Local storage for settings persistence
 * 2. Accessibility options and preferences
 * 3. Performance and user experience options
 * 4. Data management and privacy controls
 * 5. Device capabilities integration
 */

interface AppSettings {
  notifications: {
    enabled: boolean;
    eventReminders: boolean;
    emailNotifications: boolean;
    soundEnabled: boolean;
    vibrationEnabled: boolean;
    reminderMinutes: number;
  };
  appearance: {
    theme: 'light' | 'dark' | 'auto';
    language: string;
    fontSize: 'small' | 'medium' | 'large';
    highContrast: boolean;
    reducedMotion: boolean;
  };
  privacy: {
    locationTracking: boolean;
    analytics: boolean;
    crashReporting: boolean;
    dataSharing: boolean;
  };
  performance: {
    offlineMode: boolean;
    autoSync: boolean;
    imageCaching: boolean;
    backgroundRefresh: boolean;
  };
}

const Settings: React.FC = () => {
  const { user, updateUser, isAuthenticated } = useAuth();
  const { events, syncEvents } = useEvents();
  const { capabilities, vibrate } = useDevice();
  const history = useHistory();

  const [settings, setSettings] = useState<AppSettings>({
    notifications: {
      enabled: user?.preferences.notifications ?? true,
      eventReminders: true,
      emailNotifications: false,
      soundEnabled: true,
      vibrationEnabled: capabilities.haptics,
      reminderMinutes: 15
    },
    appearance: {
      theme: user?.preferences.theme ?? 'auto',
      language: user?.preferences.language ?? 'es',
      fontSize: 'medium',
      highContrast: false,
      reducedMotion: false
    },
    privacy: {
      locationTracking: true,
      analytics: true,
      crashReporting: true,
      dataSharing: false
    },
    performance: {
      offlineMode: true,
      autoSync: true,
      imageCaching: true,
      backgroundRefresh: true
    }
  });

  const [showResetAlert, setShowResetAlert] = useState(false);
  const [showExportAlert, setShowExportAlert] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Redirect if not authenticated
  React.useEffect(() => {
    if (!isAuthenticated) {
      history.push('/login');
    }
  }, [isAuthenticated, history]);

  // Load settings on mount
  React.useEffect(() => {
    const loadSettings = async () => {
      try {
        const { value } = await Preferences.get({ key: 'app_settings' });
        if (value) {
          const savedSettings = JSON.parse(value);
          setSettings(prev => ({ ...prev, ...savedSettings }));
        }
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    };
    
    loadSettings();
  }, []);

  const saveSettings = useCallback(async (newSettings: AppSettings) => {
    try {
      await Preferences.set({ 
        key: 'app_settings', 
        value: JSON.stringify(newSettings) 
      });
      
      // Update user preferences in auth context
      if (user) {
        await updateUser({
          preferences: {
            ...user.preferences,
            notifications: newSettings.notifications.enabled,
            theme: newSettings.appearance.theme,
            language: newSettings.appearance.language
          }
        });
      }
      
      setSettings(newSettings);
      
      // Provide haptic feedback if enabled
      if (newSettings.notifications.vibrationEnabled && capabilities.haptics) {
        await vibrate();
      }
      
    } catch (error) {
      console.error('Error saving settings:', error);
      setToastMessage('Error al guardar configuraciones');
      setShowToast(true);
    }
  }, [user, updateUser, vibrate, capabilities.haptics]);

  const updateSetting = useCallback(async (
    section: keyof AppSettings,
    key: string,
    value: any
  ) => {
    const newSettings = {
      ...settings,
      [section]: {
        ...settings[section],
        [key]: value
      }
    };
    await saveSettings(newSettings);
  }, [settings, saveSettings]);

  const handleResetSettings = useCallback(async () => {
    try {
      await Preferences.remove({ key: 'app_settings' });
      
      const defaultSettings: AppSettings = {
        notifications: {
          enabled: true,
          eventReminders: true,
          emailNotifications: false,
          soundEnabled: true,
          vibrationEnabled: capabilities.haptics,
          reminderMinutes: 15
        },
        appearance: {
          theme: 'auto',
          language: 'es',
          fontSize: 'medium',
          highContrast: false,
          reducedMotion: false
        },
        privacy: {
          locationTracking: true,
          analytics: true,
          crashReporting: true,
          dataSharing: false
        },
        performance: {
          offlineMode: true,
          autoSync: true,
          imageCaching: true,
          backgroundRefresh: true
        }
      };
      
      setSettings(defaultSettings);
      setToastMessage('Configuraciones restablecidas a los valores predeterminados');
      setShowToast(true);
      
    } catch (error) {
      console.error('Error resetting settings:', error);
      setToastMessage('Error al restablecer configuraciones');
      setShowToast(true);
    }
  }, [capabilities.haptics]);

  const handleExportData = useCallback(async () => {
    try {
      const exportData = {
        events: events,
        settings: settings,
        user: user,
        exportDate: new Date().toISOString()
      };
      
      const dataStr = JSON.stringify(exportData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `event-manager-data-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      setToastMessage('Datos exportados exitosamente');
      setShowToast(true);
      
    } catch (error) {
      console.error('Error exporting data:', error);
      setToastMessage('Error al exportar datos');
      setShowToast(true);
    }
  }, [events, settings, user]);

  const handleSyncData = useCallback(async () => {
    setIsLoading(true);
    try {
      await syncEvents();
      setToastMessage('Datos sincronizados exitosamente');
      setShowToast(true);
    } catch (error) {
      console.error('Error syncing data:', error);
      setToastMessage('Error al sincronizar datos');
      setShowToast(true);
    } finally {
      setIsLoading(false);
    }
  }, [syncEvents]);

  return (
    <IonPage>
      <IonHeader translucent>
        <IonToolbar>
          <IonTitle>Configuraciones</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <IonHeader collapse="condense">
          <IonToolbar>
            <IonTitle size="large">Configuraciones</IonTitle>
          </IonToolbar>
        </IonHeader>

        <div className="settings__container">
          {/* Notifications Settings */}
          <IonCard className="settings__card">
            <IonCardHeader>
              <IonCardTitle>
                <IonIcon icon={notificationsOutline} />
                Notificaciones
              </IonCardTitle>
            </IonCardHeader>
            
            <IonCardContent>
              <IonList>
                <IonItem>
                  <IonLabel>
                    <h3>Habilitar Notificaciones</h3>
                    <p>Recibir notificaciones de eventos y recordatorios</p>
                  </IonLabel>
                  <IonToggle
                    checked={settings.notifications.enabled}
                    onIonChange={(e) => updateSetting('notifications', 'enabled', e.detail.checked)}
                  />
                </IonItem>
                
                <IonItem disabled={!settings.notifications.enabled}>
                  <IonLabel>
                    <h3>Recordatorios de Eventos</h3>
                    <p>Recibir recordatorios de eventos próximos</p>
                  </IonLabel>
                  <IonToggle
                    checked={settings.notifications.eventReminders}
                    onIonChange={(e) => updateSetting('notifications', 'eventReminders', e.detail.checked)}
                  />
                </IonItem>
                
                <IonItem disabled={!settings.notifications.enabled}>
                  <IonIcon icon={volumeHighOutline} slot="start" />
                  <IonLabel>Sonido</IonLabel>
                  <IonToggle
                    checked={settings.notifications.soundEnabled}
                    onIonChange={(e) => updateSetting('notifications', 'soundEnabled', e.detail.checked)}
                  />
                </IonItem>
                
                {capabilities.haptics && (
                  <IonItem disabled={!settings.notifications.enabled}>
                    <IonIcon icon={phonePortraitOutline} slot="start" />
                    <IonLabel>Vibración</IonLabel>
                    <IonToggle
                      checked={settings.notifications.vibrationEnabled}
                      onIonChange={(e) => updateSetting('notifications', 'vibrationEnabled', e.detail.checked)}
                    />
                  </IonItem>
                )}
                
                <IonItem disabled={!settings.notifications.enabled}>
                  <IonLabel position="stacked">Tiempo de Recordatorio Predeterminado</IonLabel>
                  <IonRange
                    min={5}
                    max={1440}
                    step={5}
                    value={settings.notifications.reminderMinutes}
                    onIonInput={(e) => updateSetting('notifications', 'reminderMinutes', e.detail.value)}
                    pinFormatter={(value: number) => {
                      if (value < 60) return `${value}m`;
                      const hours = Math.floor(value / 60);
                      const minutes = value % 60;
                      return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
                    }}
                  />
                  <IonNote slot="helper">
                    {settings.notifications.reminderMinutes < 60 
                      ? `${settings.notifications.reminderMinutes} minutos antes`
                      : settings.notifications.reminderMinutes === 60
                      ? '1 hora antes'
                      : settings.notifications.reminderMinutes === 1440
                      ? '1 día antes'
                      : `${Math.floor(settings.notifications.reminderMinutes / 60)} horas antes`
                    }
                  </IonNote>
                </IonItem>
              </IonList>
            </IonCardContent>
          </IonCard>

          {/* Appearance Settings */}
          <IonCard className="settings__card">
            <IonCardHeader>
              <IonCardTitle>
                <IonIcon icon={moonOutline} />
                Apariencia
              </IonCardTitle>
            </IonCardHeader>
            
            <IonCardContent>
              <IonList>
                <IonItem>
                  <IonLabel position="stacked">Tema</IonLabel>
                  <IonSelect
                    value={settings.appearance.theme}
                    onIonChange={(e) => updateSetting('appearance', 'theme', e.detail.value)}
                    interface="popover"
                  >
                    <IonSelectOption value="light">Claro</IonSelectOption>
                    <IonSelectOption value="dark">Oscuro</IonSelectOption>
                    <IonSelectOption value="auto">Automático (Sistema)</IonSelectOption>
                  </IonSelect>
                </IonItem>
                
                <IonItem>
                  <IonIcon icon={languageOutline} slot="start" />
                  <IonLabel position="stacked">Idioma</IonLabel>
                  <IonSelect
                    value={settings.appearance.language}
                    onIonChange={(e) => updateSetting('appearance', 'language', e.detail.value)}
                    interface="popover"
                  >
                    <IonSelectOption value="es">Español</IonSelectOption>
                  </IonSelect>
                </IonItem>
                
                <IonItem>
                  <IonLabel position="stacked">Tamaño de Fuente</IonLabel>
                  <IonSelect
                    value={settings.appearance.fontSize}
                    onIonChange={(e) => updateSetting('appearance', 'fontSize', e.detail.value)}
                    interface="popover"
                  >
                    <IonSelectOption value="small">Pequeño</IonSelectOption>
                    <IonSelectOption value="medium">Mediano</IonSelectOption>
                    <IonSelectOption value="large">Grande</IonSelectOption>
                  </IonSelect>
                </IonItem>
                
                <IonItem>
                  <IonLabel>
                    <h3>Alto Contraste</h3>
                    <p>Mejorar la visibilidad para mejor accesibilidad</p>
                  </IonLabel>
                  <IonToggle
                    checked={settings.appearance.highContrast}
                    onIonChange={(e) => updateSetting('appearance', 'highContrast', e.detail.checked)}
                  />
                </IonItem>
                
                <IonItem>
                  <IonLabel>
                    <h3>Reducir Movimiento</h3>
                    <p>Minimizar animaciones y transiciones</p>
                  </IonLabel>
                  <IonToggle
                    checked={settings.appearance.reducedMotion}
                    onIonChange={(e) => updateSetting('appearance', 'reducedMotion', e.detail.checked)}
                  />
                </IonItem>
              </IonList>
            </IonCardContent>
          </IonCard>

          {/* Privacy Settings */}
          <IonCard className="settings__card">
            <IonCardHeader>
              <IonCardTitle>
                <IonIcon icon={shieldCheckmarkOutline} />
                Privacidad y Seguridad
              </IonCardTitle>
            </IonCardHeader>
            
            <IonCardContent>
              <IonList>
                <IonItem>
                  <IonLabel>
                    <h3>Seguimiento de Ubicación</h3>
                    <p>Permitir acceso a ubicación para funciones de eventos</p>
                  </IonLabel>
                  <IonToggle
                    checked={settings.privacy.locationTracking}
                    onIonChange={(e) => updateSetting('privacy', 'locationTracking', e.detail.checked)}
                  />
                </IonItem>
                
                <IonItem>
                  <IonLabel>
                    <h3>Análisis</h3>
                    <p>Ayudar a mejorar la aplicación con análisis de uso</p>
                  </IonLabel>
                  <IonToggle
                    checked={settings.privacy.analytics}
                    onIonChange={(e) => updateSetting('privacy', 'analytics', e.detail.checked)}
                  />
                </IonItem>
                
                <IonItem>
                  <IonLabel>
                    <h3>Reporte de Errores</h3>
                    <p>Enviar reportes de errores para mejorar la estabilidad</p>
                  </IonLabel>
                  <IonToggle
                    checked={settings.privacy.crashReporting}
                    onIonChange={(e) => updateSetting('privacy', 'crashReporting', e.detail.checked)}
                  />
                </IonItem>
              </IonList>
            </IonCardContent>
          </IonCard>

          {/* Data Management */}
          <IonCard className="settings__card">
            <IonCardHeader>
              <IonCardTitle>Gestión de Datos</IonCardTitle>
            </IonCardHeader>
            
            <IonCardContent>
              <div className="settings__actions">
                <CustomButton
                  variant="outline"
                  size="small"
                  icon={refreshOutline}
                  onClick={handleSyncData}
                  loading={isLoading}
                  fullWidth
                  ariaLabel="Sincronizar datos con servidor"
                >
                  Sincronizar Datos
                </CustomButton>
                
                <CustomButton
                  variant="outline"
                  size="small"
                  icon={downloadOutline}
                  onClick={() => setShowExportAlert(true)}
                  fullWidth
                  ariaLabel="Exportar tus datos"
                >
                  Exportar Datos
                </CustomButton>
                
                <CustomButton
                  variant="danger"
                  size="small"
                  icon={trashOutline}
                  onClick={() => setShowResetAlert(true)}
                  fullWidth
                  ariaLabel="Restablecer todas las configuraciones"
                >
                  Restablecer Configuraciones
                </CustomButton>
              </div>
            </IonCardContent>
          </IonCard>
        </div>

        {/* Reset Settings Alert */}
        <IonAlert
          isOpen={showResetAlert}
          onDidDismiss={() => setShowResetAlert(false)}
          header="Restablecer Configuraciones"
          message="¿Estás seguro de que quieres restablecer todas las configuraciones a los valores predeterminados? Esta acción no se puede deshacer."
          buttons={[
            {
              text: 'Cancelar',
              role: 'cancel'
            },
            {
              text: 'Restablecer',
              role: 'destructive',
              handler: handleResetSettings
            }
          ]}
        />

        {/* Export Data Alert */}
        <IonAlert
          isOpen={showExportAlert}
          onDidDismiss={() => setShowExportAlert(false)}
          header="Exportar Datos"
          message="Esto descargará un archivo JSON que contiene todos tus eventos, configuraciones y datos de perfil."
          buttons={[
            {
              text: 'Cancelar',
              role: 'cancel'
            },
            {
              text: 'Exportar',
              handler: handleExportData
            }
          ]}
        />

        {/* Toast for User Feedback */}
        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={3000}
          position="top"
          buttons={[
            {
              text: 'Cerrar',
              role: 'cancel'
            }
          ]}
        />
      </IonContent>
    </IonPage>
  );
};

export default Settings;
