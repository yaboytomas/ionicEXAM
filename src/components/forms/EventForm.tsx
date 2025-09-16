import React, { useState, useCallback } from 'react';
import {
  IonItem,
  IonLabel,
  IonInput,
  IonTextarea,
  IonSelect,
  IonSelectOption,
  IonDatetime,
  IonCheckbox,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonIcon,
  IonImg
} from '@ionic/react';
import { locationOutline, cameraOutline, calendarOutline } from 'ionicons/icons';
import { Event } from '../../context/EventContext';
import { useDevice } from '../../context/DeviceContext';
import CustomButton from '../common/CustomButton';
import './EventForm.css';

/**
 * EventForm - Demonstrates Form Design Best Practices:
 * 1. Visual Hierarchy - Grouped sections and clear labels
 * 2. Balance - Proper spacing between form elements
 * 3. Contrast - Clear distinction between input states
 * 4. Usability - Intuitive field organization
 * 5. Accessibility - Proper labeling and keyboard navigation
 */

interface EventFormProps {
  initialData?: Partial<Event>;
  onSubmit: (eventData: Omit<Event, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
}

interface FormData {
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  locationName: string;
  locationAddress: string;
  category: Event['category'];
  isPrivate: boolean;
  reminderMinutes: number;
  imageUrl?: string;
}

const EventForm: React.FC<EventFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false
}) => {
  const { takePhoto, selectPhoto, getCurrentLocation } = useDevice();
  
  const [formData, setFormData] = useState<FormData>({
    title: initialData?.title || '',
    description: initialData?.description || '',
    startDate: initialData?.startDate || new Date().toISOString(),
    endDate: initialData?.endDate || new Date(Date.now() + 3600000).toISOString(),
    locationName: initialData?.location?.name || '',
    locationAddress: initialData?.location?.address || '',
    category: initialData?.category || 'personal',
    isPrivate: initialData?.isPrivate || false,
    reminderMinutes: initialData?.reminderMinutes || 15,
    imageUrl: initialData?.imageUrl
  });

  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  const updateField = useCallback((field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  }, [errors]);

  const validateForm = (): boolean => {
    const newErrors: Partial<FormData> = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'El título es requerido';
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'La descripción es requerida';
    }
    
    if (!formData.locationName.trim()) {
      newErrors.locationName = 'El nombre del lugar es requerido';
    }
    
    if (new Date(formData.endDate) <= new Date(formData.startDate)) {
      newErrors.endDate = 'La fecha de fin debe ser posterior a la fecha de inicio';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    const eventData: Omit<Event, 'id' | 'createdAt' | 'updatedAt'> = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      startDate: formData.startDate,
      endDate: formData.endDate,
      location: {
        name: formData.locationName.trim(),
        address: formData.locationAddress.trim()
      },
      category: formData.category,
      isPrivate: formData.isPrivate,
      reminderMinutes: formData.reminderMinutes,
      attendees: [],
      createdBy: 'current-user',
      imageUrl: formData.imageUrl
    };

    await onSubmit(eventData);
  };

  const handleTakePhoto = async () => {
    const photoUrl = await takePhoto();
    if (photoUrl) {
      updateField('imageUrl', photoUrl);
    }
  };

  const handleSelectPhoto = async () => {
    const photoUrl = await selectPhoto();
    if (photoUrl) {
      updateField('imageUrl', photoUrl);
    }
  };

  const handleGetLocation = async () => {
    setIsLoadingLocation(true);
    try {
      const position = await getCurrentLocation();
      if (position) {
        // In a real app, you'd reverse geocode to get the address
        updateField('locationAddress', `${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`);
      }
    } catch (error) {
      console.error('Failed to get location:', error);
    } finally {
      setIsLoadingLocation(false);
    }
  };

  return (
    <div className="event-form">
      <IonCard className="event-form__card">
        <IonCardHeader>
          <IonCardTitle className="event-form__title">
            {initialData ? 'Editar Evento' : 'Crear Nuevo Evento'}
          </IonCardTitle>
        </IonCardHeader>

        <IonCardContent>
          {/* Basic Information Section */}
          <div className="event-form__section">
            <h3 className="event-form__section-title">
              <IonIcon icon={calendarOutline} />
              Detalles del Evento
            </h3>

            <IonItem className={`event-form__item ${errors.title ? 'event-form__item--error' : ''}`}>
              <IonLabel position="stacked">Título del Evento *</IonLabel>
              <IonInput
                value={formData.title}
                onIonInput={(e) => updateField('title', e.detail.value!)}
                placeholder="Ingresa el título del evento"
                maxlength={100}
                counter={true}
                aria-describedby={errors.title ? 'title-error' : undefined}
              />
              {errors.title && (
                <div id="title-error" className="event-form__error">{errors.title}</div>
              )}
            </IonItem>

            <IonItem className={`event-form__item ${errors.description ? 'event-form__item--error' : ''}`}>
              <IonLabel position="stacked">Descripción *</IonLabel>
              <IonTextarea
                value={formData.description}
                onIonInput={(e) => updateField('description', e.detail.value!)}
                placeholder="Ingresa la descripción del evento"
                rows={3}
                maxlength={500}
                counter={true}
                aria-describedby={errors.description ? 'description-error' : undefined}
              />
              {errors.description && (
                <div id="description-error" className="event-form__error">{errors.description}</div>
              )}
            </IonItem>

            <IonItem>
              <IonLabel position="stacked">Categoría</IonLabel>
              <IonSelect
                value={formData.category}
                onIonChange={(e) => updateField('category', e.detail.value!)}
                interface="popover"
              >
                <IonSelectOption value="work">Trabajo</IonSelectOption>
                <IonSelectOption value="personal">Personal</IonSelectOption>
                <IonSelectOption value="social">Social</IonSelectOption>
                <IonSelectOption value="sports">Deportes</IonSelectOption>
                <IonSelectOption value="education">Educación</IonSelectOption>
                <IonSelectOption value="other">Otro</IonSelectOption>
              </IonSelect>
            </IonItem>
          </div>

          {/* Date & Time Section */}
          <div className="event-form__section">
            <h3 className="event-form__section-title">Fecha y Hora</h3>

            <IonItem>
              <IonLabel position="stacked">Fecha y Hora de Inicio</IonLabel>
              <IonDatetime
                value={formData.startDate}
                onIonChange={(e) => updateField('startDate', e.detail.value as string)}
                presentation="date-time"
                min={new Date().toISOString()}
              />
            </IonItem>

            <IonItem className={`event-form__item ${errors.endDate ? 'event-form__item--error' : ''}`}>
              <IonLabel position="stacked">Fecha y Hora de Fin</IonLabel>
              <IonDatetime
                value={formData.endDate}
                onIonChange={(e) => updateField('endDate', e.detail.value as string)}
                presentation="date-time"
                min={formData.startDate}
              />
              {errors.endDate && (
                <div className="event-form__error">{errors.endDate}</div>
              )}
            </IonItem>

            <IonItem>
              <IonLabel position="stacked">Recordatorio</IonLabel>
              <IonSelect
                value={formData.reminderMinutes}
                onIonChange={(e) => updateField('reminderMinutes', e.detail.value!)}
                interface="popover"
              >
                <IonSelectOption value={0}>Sin recordatorio</IonSelectOption>
                <IonSelectOption value={5}>5 minutos antes</IonSelectOption>
                <IonSelectOption value={15}>15 minutos antes</IonSelectOption>
                <IonSelectOption value={30}>30 minutos antes</IonSelectOption>
                <IonSelectOption value={60}>1 hora antes</IonSelectOption>
                <IonSelectOption value={1440}>1 día antes</IonSelectOption>
              </IonSelect>
            </IonItem>
          </div>

          {/* Location Section */}
          <div className="event-form__section">
            <h3 className="event-form__section-title">
              <IonIcon icon={locationOutline} />
              Ubicación
            </h3>

            <IonItem className={`event-form__item ${errors.locationName ? 'event-form__item--error' : ''}`}>
              <IonLabel position="stacked">Nombre del Lugar *</IonLabel>
              <IonInput
                value={formData.locationName}
                onIonInput={(e) => updateField('locationName', e.detail.value!)}
                placeholder="ej., Sala de Conferencias A"
                aria-describedby={errors.locationName ? 'location-name-error' : undefined}
              />
              {errors.locationName && (
                <div id="location-name-error" className="event-form__error">{errors.locationName}</div>
              )}
            </IonItem>

            <IonItem>
              <IonLabel position="stacked">Dirección</IonLabel>
              <IonInput
                value={formData.locationAddress}
                onIonInput={(e) => updateField('locationAddress', e.detail.value!)}
                placeholder="Ingresa la dirección completa"
              />
            </IonItem>

            <div className="event-form__location-actions">
              <CustomButton
                variant="outline"
                size="small"
                icon={locationOutline}
                onClick={handleGetLocation}
                loading={isLoadingLocation}
                ariaLabel="Obtener ubicación actual"
              >
                Usar Ubicación Actual
              </CustomButton>
            </div>
          </div>

          {/* Photo Section */}
          <div className="event-form__section">
            <h3 className="event-form__section-title">
              <IonIcon icon={cameraOutline} />
              Foto del Evento
            </h3>

            {formData.imageUrl && (
              <div className="event-form__photo-preview">
                <IonImg src={formData.imageUrl} alt="Vista previa de foto del evento" />
              </div>
            )}

            <div className="event-form__photo-actions">
              <CustomButton
                variant="outline"
                size="small"
                icon={cameraOutline}
                onClick={handleTakePhoto}
                ariaLabel="Tomar una foto"
              >
                Tomar Foto
              </CustomButton>
              <CustomButton
                variant="outline"
                size="small"
                onClick={handleSelectPhoto}
                ariaLabel="Seleccionar de galería"
              >
                Elegir de Galería
              </CustomButton>
            </div>
          </div>

          {/* Settings Section */}
          <div className="event-form__section">
            <h3 className="event-form__section-title">Configuraciones</h3>

            <IonItem>
              <IonCheckbox
                checked={formData.isPrivate}
                onIonChange={(e) => updateField('isPrivate', e.detail.checked)}
                slot="start"
                aria-describedby="private-event-description"
              />
              <IonLabel>
                <h3>Evento Privado</h3>
                <p id="private-event-description">Solo tú puedes ver este evento</p>
              </IonLabel>
            </IonItem>
          </div>

          {/* Form Actions */}
          <div className="event-form__actions">
            <CustomButton
              variant="secondary"
              onClick={onCancel}
              disabled={isLoading}
              fullWidth
            >
              Cancelar
            </CustomButton>
            <CustomButton
              variant="primary"
              onClick={handleSubmit}
              loading={isLoading}
              fullWidth
            >
              {initialData ? 'Actualizar Evento' : 'Crear Evento'}
            </CustomButton>
          </div>
        </IonCardContent>
      </IonCard>
    </div>
  );
};

export default EventForm;
