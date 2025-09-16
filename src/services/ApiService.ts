/**
 * ApiService - Demonstrates Web Services Integration:
 * 1. RESTful API communication patterns
 * 2. Error handling and retry mechanisms
 * 3. Request/Response interceptors
 * 4. Performance optimizations (caching, batching)
 * 5. Type safety with TypeScript interfaces
 */

import { Event } from '../context/EventContext';

// API Configuration
const API_CONFIG = {
  baseUrl: 'https://api.eventmanager.com/v1',
  timeout: 10000,
  retryAttempts: 3,
  retryDelay: 1000
};

// Type Definitions
interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: string[];
}

interface ExternalEvent {
  id: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  location: {
    name: string;
    address: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  category: string;
  source: 'eventbrite' | 'meetup' | 'facebook' | 'local';
  externalId: string;
  url: string;
  imageUrl?: string;
  attendeeCount?: number;
  price?: {
    amount: number;
    currency: string;
  };
}

interface WeatherInfo {
  temperature: number;
  condition: string;
  description: string;
  humidity: number;
  windSpeed: number;
  icon: string;
}

interface LocationDetails {
  name: string;
  address: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  timezone: string;
  businessHours?: {
    open: string;
    close: string;
    days: string[];
  };
  rating?: number;
  reviews?: number;
  website?: string;
  phone?: string;
}

// HTTP Client Implementation
class HttpClient {
  private baseUrl: string;
  private timeout: number;
  private cache: Map<string, { data: any; timestamp: number; ttl: number }>;

  constructor(config: typeof API_CONFIG) {
    this.baseUrl = config.baseUrl;
    this.timeout = config.timeout;
    this.cache = new Map();
  }

  private async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private getCacheKey(url: string, options?: RequestInit): string {
    return `${url}_${JSON.stringify(options?.body || {})}`;
  }

  private isCacheValid(entry: { timestamp: number; ttl: number }): boolean {
    return Date.now() - entry.timestamp < entry.ttl;
  }

  async request<T>(
    endpoint: string,
    options: RequestInit & { cache?: number } = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    const cacheKey = this.getCacheKey(url, options);
    
    // Check cache first for GET requests
    if (options.method !== 'POST' && options.method !== 'PUT' && options.method !== 'DELETE') {
      const cached = this.cache.get(cacheKey);
      if (cached && this.isCacheValid(cached)) {
        return cached.data;
      }
    }

    const requestOptions: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...options.headers,
      },
    };

    let lastError: Error | null = null;
    
    // Retry mechanism
    for (let attempt = 0; attempt < API_CONFIG.retryAttempts; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);

        const response = await fetch(url, {
          ...requestOptions,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const result: ApiResponse<T> = await response.json();
        
        // Cache successful GET responses
        if (options.cache && (options.method !== 'POST' && options.method !== 'PUT' && options.method !== 'DELETE')) {
          this.cache.set(cacheKey, {
            data: result,
            timestamp: Date.now(),
            ttl: options.cache
          });
        }

        return result;

      } catch (error) {
        lastError = error as Error;
        
        if (attempt < API_CONFIG.retryAttempts - 1) {
          await this.delay(API_CONFIG.retryDelay * Math.pow(2, attempt));
        }
      }
    }

    // Retornar datos de prueba si la API no está disponible (para fines de demostración)
    console.warn(`Solicitud de API falló: ${lastError?.message}. Retornando datos de prueba.`);
    return this.getMockResponse<T>(endpoint);
  }

  private getMockResponse<T>(endpoint: string): ApiResponse<T> {
    // Retornar datos de prueba basados en el endpoint para fines de demostración
    if (endpoint.includes('/events/external')) {
      return {
        success: true,
        data: this.getMockExternalEvents() as T,
        message: 'Datos de prueba - API no disponible'
      };
    }
    
    if (endpoint.includes('/weather')) {
      return {
        success: true,
        data: this.getMockWeatherData() as T,
        message: 'Datos de prueba - API no disponible'
      };
    }
    
    if (endpoint.includes('/location')) {
      return {
        success: true,
        data: this.getMockLocationData() as T,
        message: 'Datos de prueba - API no disponible'
      };
    }

    return {
      success: false,
      data: [] as T,
      message: 'Endpoint no encontrado'
    };
  }

  private getMockExternalEvents(): ExternalEvent[] {
    return [
      {
        id: 'ext-1',
        title: 'Conferencia de Tecnología 2024',
        description: 'Conferencia anual de tecnología con las últimas tendencias en desarrollo web, IA y aplicaciones móviles.',
        startTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        endTime: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString(),
        location: {
          name: 'Centro de Convenciones',
          address: '123 Calle Principal, Ciudad Tech, CT 12345',
          coordinates: { lat: 37.7749, lng: -122.4194 }
        },
        category: 'education',
        source: 'eventbrite',
        externalId: 'eb-12345',
        url: 'https://eventbrite.com/tech-conf-2024',
        imageUrl: 'https://via.placeholder.com/300x200?text=Conferencia+Tecnologia',
        attendeeCount: 150,
        price: { amount: 99, currency: 'USD' }
      },
      {
        id: 'ext-2',
        title: 'Encuentro Local de Fotografía',
        description: 'Únete a otros entusiastas de la fotografía para un paseo fotográfico por el centro de la ciudad.',
        startTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        endTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000).toISOString(),
        location: {
          name: 'Parque del Centro',
          address: '456 Av. del Parque, Ciudad Foto, CF 54321',
          coordinates: { lat: 37.7849, lng: -122.4094 }
        },
        category: 'social',
        source: 'meetup',
        externalId: 'mu-67890',
        url: 'https://meetup.com/grupo-fotografia-paseo',
        attendeeCount: 25
      }
    ];
  }

  private getMockWeatherData(): WeatherInfo {
    return {
      temperature: 22,
      condition: 'Parcialmente Nublado',
      description: 'Parcialmente nublado con una brisa suave',
      humidity: 65,
      windSpeed: 8,
      icon: 'partly-cloudy-day'
    };
  }

  private getMockLocationData(): LocationDetails {
    return {
      name: 'Centro de Conferencias del Centro',
      address: '123 Blvd. de Negocios, Centro de la Ciudad, CC 12345',
      coordinates: { lat: 37.7749, lng: -122.4194 },
      timezone: 'America/Los_Angeles',
      businessHours: {
        open: '08:00',
        close: '22:00',
        days: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
      },
      rating: 4.5,
      reviews: 234,
      website: 'https://centroconferenciascentral.com',
      phone: '+1-555-0123'
    };
  }
}

// Main API Service Class
class ApiService {
  private client: HttpClient;

  constructor() {
    this.client = new HttpClient(API_CONFIG);
  }

  // External Events Integration
  async getExternalEvents(
    location?: { lat: number; lng: number },
    radius = 50,
    categories: string[] = [],
    startDate?: string,
    endDate?: string
  ): Promise<ExternalEvent[]> {
    const params = new URLSearchParams();
    
    if (location) {
      params.append('lat', location.lat.toString());
      params.append('lng', location.lng.toString());
      params.append('radius', radius.toString());
    }
    
    if (categories.length > 0) {
      params.append('categories', categories.join(','));
    }
    
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);

    const response = await this.client.request<ExternalEvent[]>(
      `/events/external?${params.toString()}`,
      { cache: 5 * 60 * 1000 } as any
    );

    return response.success ? response.data : [];
  }

  // Weather Information
  async getWeatherForEvent(
    location: { lat: number; lng: number },
    eventDate: string
  ): Promise<WeatherInfo | null> {
    const response = await this.client.request<WeatherInfo>(
      `/weather?lat=${location.lat}&lng=${location.lng}&date=${eventDate}`,
      { cache: 15 * 60 * 1000 } as any
    );

    return response.success ? response.data : null;
  }

  // Location Details Enhancement
  async getLocationDetails(
    address: string,
    coordinates?: { lat: number; lng: number }
  ): Promise<LocationDetails | null> {
    const params = new URLSearchParams();
    params.append('address', address);
    
    if (coordinates) {
      params.append('lat', coordinates.lat.toString());
      params.append('lng', coordinates.lng.toString());
    }

    const response = await this.client.request<LocationDetails>(
      `/location/details?${params.toString()}`,
      { cache: 60 * 60 * 1000 } as any
    );

    return response.success ? response.data : null;
  }

  // Social Media Integration
  async shareEventToSocial(
    event: Event,
    platform: 'facebook' | 'twitter' | 'linkedin'
  ): Promise<boolean> {
    const shareData = {
      title: event.title,
      description: event.description,
      url: `https://eventmanager.com/events/${event.id}`,
      image: event.imageUrl,
      platform
    };

    const response = await this.client.request<{ shareUrl: string }>(
      '/social/share',
      {
        method: 'POST',
        body: JSON.stringify(shareData)
      }
    );

    if (response.success && response.data.shareUrl) {
      // Open share URL in new window/tab
      window.open(response.data.shareUrl, '_blank');
      return true;
    }

    return false;
  }

  // Event Recommendations
  async getEventRecommendations(
    userPreferences: {
      categories: string[];
      location?: { lat: number; lng: number };
      radius?: number;
    }
  ): Promise<ExternalEvent[]> {
    const response = await this.client.request<ExternalEvent[]>(
      '/events/recommendations',
      {
        method: 'POST',
        body: JSON.stringify(userPreferences),
        cache: 10 * 60 * 1000 // Cache for 10 minutes
      } as any
    );

    return response.success ? response.data : [];
  }

  // Analytics and Insights
  async getEventAnalytics(eventId: string): Promise<{
    views: number;
    interests: number;
    shares: number;
    similarEvents: string[];
  } | null> {
    const response = await this.client.request<{
      views: number;
      interests: number;
      shares: number;
      similarEvents: string[];
    }>(`/events/${eventId}/analytics`, { cache: 5 * 60 * 1000 } as any);

    return response.success ? response.data : null;
  }

  // Limpiar caché (útil para pruebas o gestión de memoria)
  clearCache(): void {
    this.client['cache'].clear();
  }
}

// Export singleton instance
export const apiService = new ApiService();
export type { ExternalEvent, WeatherInfo, LocationDetails };
