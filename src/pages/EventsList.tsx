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
  IonItem,
  IonLabel,
  IonList,
  IonImg,
  IonBadge,
  IonRefresher,
  IonRefresherContent,
  IonSegment,
  IonSegmentButton,
  IonSearchbar,
  IonInfiniteScroll,
  IonInfiniteScrollContent
} from '@ionic/react';
import {
  addOutline,
  calendarOutline,
  locationOutline,
  timeOutline,
  peopleOutline,
  lockClosedOutline
} from 'ionicons/icons';
import { useEvents, Event } from '../context/EventContext';
import { useAuth } from '../context/AuthContext';
import { useHistory } from 'react-router-dom';
import './EventsList.css';

/**
 * EventsList - Demonstrates List Design Best Practices:
 * 1. Visual Hierarchy - Clear information organization
 * 2. Balance - Proper spacing and card layouts
 * 3. Contrast - Category chips and status indicators
 * 4. Performance - Virtual scrolling and lazy loading
 * 5. Usability - Search, filter, and navigation features
 */

const EventsList: React.FC = () => {
  const { events, isLoading, syncEvents, deleteEvent } = useEvents();
  const { isAuthenticated } = useAuth();
  const history = useHistory();

  const [searchText, setSearchText] = useState('');
  const [selectedSegment, setSelectedSegment] = useState<'all' | 'upcoming' | 'my-events'>('upcoming');
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [displayedEvents, setDisplayedEvents] = useState<Event[]>([]);
  const [currentPage, setCurrentPage] = useState(0);

  const EVENTS_PER_PAGE = 10;

  // Authentication check
  useEffect(() => {
    if (!isAuthenticated) {
      history.push('/login');
    }
  }, [isAuthenticated, history]);

  // Filter and search events
  useEffect(() => {
    let filtered = [...events];

    // Apply segment filter
    switch (selectedSegment) {
      case 'upcoming':
        const now = new Date();
        filtered = filtered.filter(event => new Date(event.startDate) > now);
        break;
      case 'my-events':
        filtered = filtered.filter(event => event.createdBy === 'current-user');
        break;
      // 'all' shows all events
    }

    // Apply search filter
    if (searchText.trim()) {
      const search = searchText.toLowerCase();
      filtered = filtered.filter(event =>
        event.title.toLowerCase().includes(search) ||
        event.description.toLowerCase().includes(search) ||
        event.location.name.toLowerCase().includes(search) ||
        event.category.toLowerCase().includes(search)
      );
    }

    // Sort by date
    filtered.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

    setFilteredEvents(filtered);
    setCurrentPage(0);
    setDisplayedEvents(filtered.slice(0, EVENTS_PER_PAGE));
  }, [events, selectedSegment, searchText]);

  const handleRefresh = useCallback(async (event: CustomEvent) => {
    await syncEvents();
    event.detail.complete();
  }, [syncEvents]);

  const loadMoreEvents = useCallback(() => {
    const nextPage = currentPage + 1;
    const startIndex = nextPage * EVENTS_PER_PAGE;
    const newEvents = filteredEvents.slice(startIndex, startIndex + EVENTS_PER_PAGE);
    
    if (newEvents.length > 0) {
      setDisplayedEvents(prev => [...prev, ...newEvents]);
      setCurrentPage(nextPage);
    }
  }, [currentPage, filteredEvents]);

  const handleInfiniteScroll = useCallback((event: CustomEvent) => {
    loadMoreEvents();
    (event.target as HTMLIonInfiniteScrollElement).complete();
  }, [loadMoreEvents]);

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getCategoryColor = (category: Event['category']): string => {
    const colors = {
      work: 'primary',
      personal: 'secondary',
      social: 'tertiary',
      sports: 'success',
      education: 'warning',
      other: 'medium'
    };
    return colors[category] || 'medium';
  };

  const getCategoryLabel = (category: Event['category']): string => {
    const labels = {
      work: 'Trabajo',
      personal: 'Personal',
      social: 'Social',
      sports: 'Deportes',
      education: 'Educación',
      other: 'Otro'
    };
    return labels[category] || category;
  };

  const isUpcoming = (dateString: string): boolean => {
    return new Date(dateString) > new Date();
  };

  const EventCard: React.FC<{ event: Event }> = React.memo(({ event }) => (
    <IonCard className="event-card" button onClick={() => history.push(`/events/${event.id}`)}>
      {event.imageUrl && (
        <div className="event-card__image-container">
          <IonImg src={event.imageUrl} alt={`Imagen del evento: ${event.title}`} />
          {event.isPrivate && (
            <IonIcon icon={lockClosedOutline} className="event-card__private-indicator" />
          )}
        </div>
      )}
      
      <IonCardHeader>
        <div className="event-card__header">
          <IonCardTitle className="event-card__title">{event.title}</IonCardTitle>
          <IonChip 
            color={getCategoryColor(event.category)}
            className="event-card__category"
          >
            {getCategoryLabel(event.category)}
          </IonChip>
        </div>
        
        {isUpcoming(event.startDate) && (
          <IonBadge color="success" className="event-card__upcoming-badge">
            Próximo
          </IonBadge>
        )}
      </IonCardHeader>

      <IonCardContent>
        <p className="event-card__description">{event.description}</p>
        
        <div className="event-card__details">
          <div className="event-card__detail">
            <IonIcon icon={calendarOutline} />
            <span>{formatDate(event.startDate)}</span>
          </div>
          
          <div className="event-card__detail">
            <IonIcon icon={locationOutline} />
            <span>{event.location.name}</span>
          </div>
          
          {event.attendees.length > 0 && (
            <div className="event-card__detail">
              <IonIcon icon={peopleOutline} />
              <span>{event.attendees.length} asistentes</span>
            </div>
          )}
        </div>
      </IonCardContent>
    </IonCard>
  ));

  return (
    <IonPage>
      <IonHeader translucent>
        <IonToolbar>
          <IonTitle>Eventos</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <IonHeader collapse="condense">
          <IonToolbar>
            <IonTitle size="large">Eventos</IonTitle>
          </IonToolbar>
        </IonHeader>

        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent pullingText="Desliza para actualizar" refreshingText="Actualizando...">
          </IonRefresherContent>
        </IonRefresher>

        {/* Search and Filter Controls */}
        <div className="events-list__controls">
          <IonSearchbar
            value={searchText}
            onIonInput={(e) => setSearchText(e.detail.value!)}
            placeholder="Buscar eventos..."
            debounce={300}
            showClearButton="focus"
          />

          <IonSegment
            value={selectedSegment}
            onIonChange={(e) => setSelectedSegment(e.detail.value as any)}
          >
            <IonSegmentButton value="all">
              <IonLabel>Todos</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="upcoming">
              <IonLabel>Próximos</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="my-events">
              <IonLabel>Mis Eventos</IonLabel>
            </IonSegmentButton>
          </IonSegment>
        </div>

        {/* Events List */}
        <div className="events-list__content">
          {displayedEvents.length === 0 && !isLoading ? (
            <div className="events-list__empty">
              <IonIcon icon={calendarOutline} className="events-list__empty-icon" />
              <h2>No se Encontraron Eventos</h2>
              <p>
                {searchText.trim() 
                  ? 'Intenta ajustar tus términos de búsqueda.'
                  : '¡Comienza creando tu primer evento!'
                }
              </p>
            </div>
          ) : (
            <IonList>
              {displayedEvents.map(event => (
                <EventCard key={event.id} event={event} />
              ))}
            </IonList>
          )}

          {/* Infinite Scroll */}
          <IonInfiniteScroll
            onIonInfinite={handleInfiniteScroll}
            disabled={displayedEvents.length >= filteredEvents.length}
          >
          <IonInfiniteScrollContent
            loadingText="Cargando más eventos..."
          />
          </IonInfiniteScroll>
        </div>

        {/* Floating Action Button */}
        <IonFab vertical="bottom" horizontal="end" slot="fixed">
          <IonFabButton onClick={() => history.push('/create')}>
            <IonIcon icon={addOutline} />
          </IonFabButton>
        </IonFab>
      </IonContent>
    </IonPage>
  );
};

export default EventsList;
