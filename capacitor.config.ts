import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.eventmanager.ionic.react',
  appName: 'Gestor de Eventos',
  webDir: 'build',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_icon_config_sample',
      iconColor: '#488AFF',
      sound: 'beep.wav',
    },
    Camera: {
      permissions: {
        camera: 'Esta aplicación usa la cámara para capturar fotos de eventos.',
        photos: 'Esta aplicación accede a tus fotos para que puedas seleccionar imágenes para eventos.'
      }
    },
    Geolocation: {
      permissions: {
        location: 'Esta aplicación usa servicios de ubicación para ayudarte a encontrar eventos cercanos.'
      }
    }
  }
};

export default config;
