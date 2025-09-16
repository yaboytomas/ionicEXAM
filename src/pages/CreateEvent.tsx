import React, { useState } from 'react';
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonToast,
  useIonLoading
} from '@ionic/react';
import { useEvents } from '../context/EventContext';
import { useAuth } from '../context/AuthContext';
import { useHistory } from 'react-router-dom';
import EventForm from '../components/forms/EventForm';
import { useDevice } from '../context/DeviceContext';
import { ImpactStyle } from '@capacitor/haptics';
import './CreateEvent.css';

/**
 * CreateEvent Page - Demonstrates CRUD Operations:
 * 1. Create functionality with form validation
 * 2. Device integration for enhanced UX
 * 3. Error handling and user feedback
 * 4. Navigation and state management
 * 5. Performance optimization with loading states
 */

const CreateEvent: React.FC = () => {
  const { createEvent } = useEvents();
  const { isAuthenticated } = useAuth();
  const { vibrate } = useDevice();
  const history = useHistory();
  const [present, dismiss] = useIonLoading();

  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastColor, setToastColor] = useState<'success' | 'danger'>('success');

  // Redirect if not authenticated
  React.useEffect(() => {
    if (!isAuthenticated) {
      history.push('/login');
    }
  }, [isAuthenticated, history]);

  const handleSubmit = async (eventData: any) => {
    try {
      await present({
        message: 'Creando evento...',
        spinner: 'crescent',
        duration: 0
      });

      // Create the event
      const eventId = await createEvent(eventData);
      
      // Provide haptic feedback on success
      await vibrate(ImpactStyle.Light);
      
      // Show success message
      setToastMessage('¡Evento creado exitosamente!');
      setToastColor('success');
      setShowToast(true);
      
      // Navigate back to events list after a short delay
      setTimeout(() => {
        history.push('/events');
      }, 1500);

    } catch (error) {
      console.error('Error creating event:', error);
      
      // Provide haptic feedback on error
      await vibrate(ImpactStyle.Heavy);
      
      // Show error message
      setToastMessage('Error al crear el evento. Por favor intenta de nuevo.');
      setToastColor('danger');
      setShowToast(true);
    } finally {
      await dismiss();
    }
  };

  const handleCancel = () => {
    history.goBack();
  };

  return (
    <IonPage>
      <IonHeader translucent>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/events" />
          </IonButtons>
          <IonTitle>Crear Evento</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <IonHeader collapse="condense">
          <IonToolbar>
            <IonTitle size="large">Crear Evento</IonTitle>
          </IonToolbar>
        </IonHeader>

        <div className="create-event__content">
          <EventForm
            onSubmit={handleSubmit}
            onCancel={handleCancel}
          />
        </div>

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={3000}
          color={toastColor}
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

export default CreateEvent;
