import React, { createContext, useContext, useState, useEffect, useCallback, useReducer } from 'react';
import { Preferences } from '@capacitor/preferences';

/**
 * EventContext demonstrates advanced React patterns:
 * 1. Reducer Pattern - Complex state management with useReducer
 * 2. Action Creators - Structured state mutations
 * 3. Context + Reducer Pattern - Scalable state management
 * 4. Custom Hooks - Reusable logic encapsulation
 * 5. Optimistic Updates - Better UX patterns
 */

export interface Event {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  location: {
    name: string;
    latitude?: number;
    longitude?: number;
    address: string;
  };
  category: 'work' | 'personal' | 'social' | 'sports' | 'education' | 'other';
  attendees: string[];
  isPrivate: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  imageUrl?: string;
  reminderMinutes: number;
}

type EventAction = 
  | { type: 'SET_EVENTS'; payload: Event[] }
  | { type: 'ADD_EVENT'; payload: Event }
  | { type: 'UPDATE_EVENT'; payload: Event }
  | { type: 'DELETE_EVENT'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };

interface EventState {
  events: Event[];
  isLoading: boolean;
  error: string | null;
}

interface EventContextType extends EventState {
  createEvent: (eventData: Omit<Event, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  updateEvent: (id: string, eventData: Partial<Event>) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  getEventById: (id: string) => Event | undefined;
  getEventsByCategory: (category: Event['category']) => Event[];
  getUpcomingEvents: (days?: number) => Event[];
  syncEvents: () => Promise<void>;
}

const EventContext = createContext<EventContextType | undefined>(undefined);

// Reducer Pattern - Predictable state updates
const eventReducer = (state: EventState, action: EventAction): EventState => {
  switch (action.type) {
    case 'SET_EVENTS':
      return { ...state, events: action.payload };
    case 'ADD_EVENT':
      return { ...state, events: [...state.events, action.payload] };
    case 'UPDATE_EVENT':
      return {
        ...state,
        events: state.events.map(event =>
          event.id === action.payload.id ? action.payload : event
        )
      };
    case 'DELETE_EVENT':
      return {
        ...state,
        events: state.events.filter(event => event.id !== action.payload)
      };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    default:
      return state;
  }
};

export const EventProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(eventReducer, {
    events: [],
    isLoading: false,
    error: null
  });

  // Load events on component mount
  useEffect(() => {
    const loadEvents = async () => {
      dispatch({ type: 'SET_LOADING', payload: true });
      try {
        const { value } = await Preferences.get({ key: 'events' });
        if (value) {
          const events = JSON.parse(value);
          dispatch({ type: 'SET_EVENTS', payload: events });
        }
      } catch (error) {
        dispatch({ type: 'SET_ERROR', payload: 'Error al cargar eventos' });
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };
    
    loadEvents();
  }, []);

  // Persist events to storage whenever events change
  useEffect(() => {
    if (state.events.length > 0) {
      Preferences.set({ key: 'events', value: JSON.stringify(state.events) });
    }
  }, [state.events]);

  const createEvent = useCallback(async (eventData: Omit<Event, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
    const newEvent: Event = {
      ...eventData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Optimistic update
    dispatch({ type: 'ADD_EVENT', payload: newEvent });

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      return newEvent.id;
    } catch (error) {
      // Rollback on error
      dispatch({ type: 'DELETE_EVENT', payload: newEvent.id });
      throw error;
    }
  }, []);

  const updateEvent = useCallback(async (id: string, eventData: Partial<Event>): Promise<void> => {
    const existingEvent = state.events.find(event => event.id === id);
    if (!existingEvent) throw new Error('Evento no encontrado');

    const updatedEvent = {
      ...existingEvent,
      ...eventData,
      updatedAt: new Date().toISOString()
    };

    // Optimistic update
    dispatch({ type: 'UPDATE_EVENT', payload: updatedEvent });

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      // Rollback on error
      dispatch({ type: 'UPDATE_EVENT', payload: existingEvent });
      throw error;
    }
  }, [state.events]);

  const deleteEvent = useCallback(async (id: string): Promise<void> => {
    const eventToDelete = state.events.find(event => event.id === id);
    if (!eventToDelete) throw new Error('Evento no encontrado');

    // Optimistic update
    dispatch({ type: 'DELETE_EVENT', payload: id });

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      // Rollback on error
      dispatch({ type: 'ADD_EVENT', payload: eventToDelete });
      throw error;
    }
  }, [state.events]);

  const getEventById = useCallback((id: string): Event | undefined => {
    return state.events.find(event => event.id === id);
  }, [state.events]);

  const getEventsByCategory = useCallback((category: Event['category']): Event[] => {
    return state.events.filter(event => event.category === category);
  }, [state.events]);

  const getUpcomingEvents = useCallback((days = 7): Event[] => {
    const now = new Date();
    const futureDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    
    return state.events
      .filter(event => {
        const eventDate = new Date(event.startDate);
        return eventDate >= now && eventDate <= futureDate;
      })
      .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
  }, [state.events]);

  const syncEvents = useCallback(async (): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      // Simulate API sync
      await new Promise(resolve => setTimeout(resolve, 1000));
      dispatch({ type: 'SET_ERROR', payload: null });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Error al sincronizar eventos' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const value: EventContextType = {
    ...state,
    createEvent,
    updateEvent,
    deleteEvent,
    getEventById,
    getEventsByCategory,
    getUpcomingEvents,
    syncEvents
  };

  return <EventContext.Provider value={value}>{children}</EventContext.Provider>;
};

export const useEvents = (): EventContextType => {
  const context = useContext(EventContext);
  if (context === undefined) {
    throw new Error('useEvents must be used within an EventProvider');
  }
  return context;
};
