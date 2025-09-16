import React, { useState, useEffect, useCallback } from 'react';
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonFab,
  IonFabButton,
  IonIcon,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonChip,
  IonButton,
  IonAlert,
  IonLoading
} from '@ionic/react';
import {
  locateOutline,
  navigateOutline,
  calendarOutline,
  locationOutline
} from 'ionicons/icons';
import { useEvents } from '../context/EventContext';
import { useDevice } from '../context/DeviceContext';
import { Position } from '@capacitor/geolocation';
import './EventMap.css';

/**
 * EventMap - Demonstrates Device Peripherals Integration:
 * 1. GPS/Geolocation services for current location
 * 2. Interactive map with event markers
 * 3. Permission handling for location services
 * 4. Real-time location tracking
 * 5. Navigation integration for directions
 */

interface EventLocation {
  id: string;
  title: string;
  category: string;
  latitude: number;
  longitude: number;
  address: string;
  startDate: string;
}

const EventMap: React.FC = () => {
  const { events } = useEvents();
  const { getCurrentLocation, watchLocation, capabilities, permissions } = useDevice();

  const [currentPosition, setCurrentPosition] = useState<Position | null>(null);
  const [eventLocations, setEventLocations] = useState<EventLocation[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<EventLocation | null>(null);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [locationWatcher, setLocationWatcher] = useState<(() => void) | null>(null);

  // Process events with location data
  useEffect(() => {
    const locatedEvents: EventLocation[] = events
      .filter(event => event.location.latitude && event.location.longitude)
      .map(event => ({
        id: event.id,
        title: event.title,
        category: event.category,
        latitude: event.location.latitude!,
        longitude: event.location.longitude!,
        address: event.location.address,
        startDate: event.startDate
      }));

    setEventLocations(locatedEvents);
  }, [events]);

  // Get current location on component mount
  useEffect(() => {
    handleGetCurrentLocation();
    return () => {
      if (locationWatcher) {
        locationWatcher();
      }
    };
  }, []);

  const handleGetCurrentLocation = useCallback(async () => {
    if (!capabilities.geolocation) {
      setAlertMessage('La geolocalización no está soportada en este dispositivo');
      setShowAlert(true);
      return;
    }

    setIsLoading(true);
    try {
      const position = await getCurrentLocation();
      if (position) {
        setCurrentPosition(position);
      } else {
        throw new Error('No se puede obtener la ubicación');
      }
    } catch (error) {
      console.error('Location error:', error);
      setAlertMessage('No se puede acceder a tu ubicación. Por favor verifica los permisos de ubicación en la configuración del dispositivo.');
      setShowAlert(true);
    } finally {
      setIsLoading(false);
    }
  }, [getCurrentLocation, capabilities.geolocation]);

  const handleStartLocationTracking = useCallback(() => {
    if (!capabilities.geolocation) {
      setAlertMessage('La geolocalización no está soportada en este dispositivo');
      setShowAlert(true);
      return;
    }

    if (locationWatcher) {
      // Stop tracking
      locationWatcher();
      setLocationWatcher(null);
    } else {
      // Start tracking
      const stopWatching = watchLocation((position) => {
        setCurrentPosition(position);
      });
      setLocationWatcher(() => stopWatching);
    }
  }, [watchLocation, capabilities.geolocation, locationWatcher]);

  const handleNavigateToEvent = useCallback((event: EventLocation) => {
    if (!currentPosition) {
      setAlertMessage('Ubicación actual no disponible. Por favor habilita los servicios de ubicación.');
      setShowAlert(true);
      return;
    }

    // Open native maps app for navigation
    const url = `https://maps.google.com/maps?daddr=${event.latitude},${event.longitude}&saddr=${currentPosition.coords.latitude},${currentPosition.coords.longitude}`;
    window.open(url, '_system');
  }, [currentPosition]);

  const calculateDistance = useCallback((lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Radius of the Earth in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }, []);

  const formatDistance = (distance: number): string => {
    if (distance < 1) {
      return `${Math.round(distance * 1000)}m`;
    }
    return `${distance.toFixed(1)}km`;
  };

  const getCategoryColor = (category: string): string => {
    const colors = {
      work: 'primary',
      personal: 'secondary',
      social: 'tertiary',
      sports: 'success',
      education: 'warning',
      other: 'medium'
    };
    return colors[category as keyof typeof colors] || 'medium';
  };

  const getCategoryLabel = (category: string): string => {
    const labels: Record<string, string> = {
      work: 'Trabajo',
      personal: 'Personal',
      social: 'Social',
      sports: 'Deportes',
      education: 'Educación',
      other: 'Otro'
    };
    return labels[category] || category;
  };

  return (
    <IonPage>
      <IonHeader translucent>
        <IonToolbar>
          <IonTitle>Mapa de Eventos</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <IonHeader collapse="condense">
          <IonToolbar>
            <IonTitle size="large">Mapa de Eventos</IonTitle>
          </IonToolbar>
        </IonHeader>

        <div className="event-map__container">
          {/* Map Placeholder - In a real app, this would be a proper map component */}
          <div className="event-map__map-container">
            <div className="event-map__map-placeholder">
              <IonIcon icon={locationOutline} className="event-map__map-icon" />
              <h3>Mapa Interactivo</h3>
              <p>
                {permissions.location === 'granted' 
                  ? `Mostrando ${eventLocations.length} eventos con datos de ubicación`
                  : 'Se necesita permiso de ubicación para mostrar el mapa'
                }
              </p>
              
              {currentPosition && (
                <div className="event-map__current-location">
                  <IonChip color="primary">
                    <IonIcon icon={locateOutline} />
                    Tu Ubicación: {currentPosition.coords.latitude.toFixed(4)}, {currentPosition.coords.longitude.toFixed(4)}
                  </IonChip>
                </div>
              )}
            </div>
          </div>

          {/* Location Controls */}
          <div className="event-map__controls">
            <IonButton
              fill="outline"
              onClick={handleGetCurrentLocation}
              disabled={isLoading}
            >
              <IonIcon icon={locateOutline} slot="start" />
              Obtener Ubicación Actual
            </IonButton>
            
            <IonButton
              fill={locationWatcher ? "solid" : "outline"}
              color={locationWatcher ? "success" : "primary"}
              onClick={handleStartLocationTracking}
            >
              <IonIcon icon={navigateOutline} slot="start" />
              {locationWatcher ? 'Detener Seguimiento' : 'Rastrear Ubicación'}
            </IonButton>
          </div>

          {/* Events List with Location Data */}
          <div className="event-map__events-list">
            <h3>Eventos con Ubicación</h3>
            {eventLocations.length === 0 ? (
              <div className="event-map__no-events">
                <IonIcon icon={calendarOutline} />
                <p>No hay eventos con datos de ubicación disponibles.</p>
              </div>
            ) : (
              eventLocations.map(event => {
                const distance = currentPosition 
                  ? calculateDistance(
                      currentPosition.coords.latitude,
                      currentPosition.coords.longitude,
                      event.latitude,
                      event.longitude
                    )
                  : null;

                return (
                  <IonCard key={event.id} className="event-map__event-card">
                    <IonCardHeader>
                      <div className="event-map__event-header">
                        <IonCardTitle>{event.title}</IonCardTitle>
                        <IonChip color={getCategoryColor(event.category)}>
                          {getCategoryLabel(event.category)}
                        </IonChip>
                      </div>
                    </IonCardHeader>
                    
                    <IonCardContent>
                      <div className="event-map__event-info">
                        <div className="event-map__location-info">
                          <IonIcon icon={locationOutline} />
                          <span>{event.address}</span>
                        </div>
                        
                        <div className="event-map__coordinates">
                          <small>
                            {event.latitude.toFixed(4)}, {event.longitude.toFixed(4)}
                          </small>
                        </div>
                        
                        {distance && (
                          <div className="event-map__distance">
                            <IonChip color="secondary">
                              A {formatDistance(distance)}
                            </IonChip>
                          </div>
                        )}
                        
                        <div className="event-map__event-actions">
                          <IonButton
                            size="small"
                            fill="clear"
                            onClick={() => setSelectedEvent(event)}
                          >
                            <IonIcon icon={locationOutline} slot="start" />
                            Ver en Mapa
                          </IonButton>
                          
                          <IonButton
                            size="small"
                            fill="clear"
                            onClick={() => handleNavigateToEvent(event)}
                            disabled={!currentPosition}
                          >
                            <IonIcon icon={navigateOutline} slot="start" />
                            Navegar
                          </IonButton>
                        </div>
                      </div>
                    </IonCardContent>
                  </IonCard>
                );
              })
            )}
          </div>
        </div>

        {/* Floating Action Button for Location */}
        <IonFab vertical="bottom" horizontal="end" slot="fixed">
          <IonFabButton onClick={handleGetCurrentLocation}>
            <IonIcon icon={locateOutline} />
          </IonFabButton>
        </IonFab>

        {/* Loading Indicator */}
        <IonLoading
          isOpen={isLoading}
          message="Obteniendo tu ubicación..."
          spinner="crescent"
        />

        {/* Alert for Error Messages */}
        <IonAlert
          isOpen={showAlert}
          onDidDismiss={() => setShowAlert(false)}
          header="Servicios de Ubicación"
          message={alertMessage}
          buttons={['Aceptar']}
        />
      </IonContent>
    </IonPage>
  );
};

export default EventMap;
