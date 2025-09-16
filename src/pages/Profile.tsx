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
  IonInput,
  IonAvatar,
  IonIcon,
  IonChip,
  IonList,
  IonButton,
  IonAlert,
  IonToast,
  useIonActionSheet
} from '@ionic/react';
import {
  personOutline,
  mailOutline,
  calendarOutline,
  cameraOutline,
  statsChartOutline,
  logOutOutline,
  settingsOutline
} from 'ionicons/icons';
import { useAuth, User } from '../context/AuthContext';
import { useEvents } from '../context/EventContext';
import { useDevice } from '../context/DeviceContext';
import CustomButton from '../components/common/CustomButton';
import { useHistory } from 'react-router-dom';
import './Profile.css';

/**
 * Profile Page - Demonstrates User Management:
 * 1. User profile management and updates
 * 2. Photo upload with device integration
 * 3. Event statistics and insights
 * 4. User preferences management
 * 5. Account actions and navigation
 */

const Profile: React.FC = () => {
  const { user, updateUser, logout, isAuthenticated } = useAuth();
  const { events } = useEvents();
  const { takePhoto, selectPhoto } = useDevice();
  const [presentActionSheet] = useIonActionSheet();
  const history = useHistory();

  const [isEditing, setIsEditing] = useState(false);
  const [editedUser, setEditedUser] = useState<Partial<User>>(user || {});
  const [showLogoutAlert, setShowLogoutAlert] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Redirect if not authenticated
  React.useEffect(() => {
    if (!isAuthenticated) {
      history.push('/login');
    }
  }, [isAuthenticated, history]);

  // Calculate user statistics
  const userStats = React.useMemo(() => {
    if (!user) return { totalEvents: 0, upcomingEvents: 0, categoryCounts: {} };

    const userEvents = events.filter(event => event.createdBy === user.id || event.createdBy === 'current-user');
    const now = new Date();
    const upcomingEvents = userEvents.filter(event => new Date(event.startDate) > now);
    
    const categoryCounts = userEvents.reduce((acc, event) => {
      acc[event.category] = (acc[event.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      totalEvents: userEvents.length,
      upcomingEvents: upcomingEvents.length,
      categoryCounts
    };
  }, [events, user]);

  const handleEditProfile = useCallback(() => {
    setIsEditing(true);
    setEditedUser(user || {});
  }, [user]);

  const handleSaveProfile = useCallback(async () => {
    if (!editedUser.name?.trim()) {
      setToastMessage('El nombre es requerido');
      setShowToast(true);
      return;
    }

    try {
      await updateUser(editedUser);
      setIsEditing(false);
      setToastMessage('¡Perfil actualizado exitosamente!');
      setShowToast(true);
    } catch (error) {
      console.error('Error updating profile:', error);
      setToastMessage('Error al actualizar el perfil. Por favor intenta de nuevo.');
      setShowToast(true);
    }
  }, [editedUser, updateUser]);

  const handleCancelEdit = useCallback(() => {
    setIsEditing(false);
    setEditedUser(user || {});
  }, [user]);

  const handleUpdateAvatar = useCallback(() => {
    presentActionSheet({
      header: 'Actualizar Foto de Perfil',
      buttons: [
        {
          text: 'Tomar Foto',
          icon: cameraOutline,
          handler: async () => {
            const photoUrl = await takePhoto();
            if (photoUrl) {
              setEditedUser(prev => ({ ...prev, avatar: photoUrl }));
              if (!isEditing) {
                await updateUser({ avatar: photoUrl });
                setToastMessage('¡Foto de perfil actualizada!');
                setShowToast(true);
              }
            }
          }
        },
        {
          text: 'Elegir de Galería',
          icon: cameraOutline,
          handler: async () => {
            const photoUrl = await selectPhoto();
            if (photoUrl) {
              setEditedUser(prev => ({ ...prev, avatar: photoUrl }));
              if (!isEditing) {
                await updateUser({ avatar: photoUrl });
                setToastMessage('¡Foto de perfil actualizada!');
                setShowToast(true);
              }
            }
          }
        },
        {
          text: 'Cancelar',
          role: 'cancel'
        }
      ]
    });
  }, [takePhoto, selectPhoto, updateUser, isEditing, presentActionSheet]);

  const handleLogout = useCallback(async () => {
    await logout();
    history.push('/login');
  }, [logout, history]);

  const getCategoryColor = (category: string): string => {
    const colors: Record<string, string> = {
      work: 'primary',
      personal: 'secondary',
      social: 'tertiary',
      sports: 'success',
      education: 'warning',
      other: 'medium'
    };
    return colors[category] || 'medium';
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

  if (!user) {
    return (
      <IonPage>
        <IonContent>
          <div className="profile__loading">Cargando...</div>
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <IonHeader translucent>
        <IonToolbar>
          <IonTitle>Perfil</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <IonHeader collapse="condense">
          <IonToolbar>
            <IonTitle size="large">Perfil</IonTitle>
          </IonToolbar>
        </IonHeader>

        <div className="profile__container">
          {/* Profile Header */}
          <IonCard className="profile__header-card">
            <IonCardContent>
              <div className="profile__header">
                <div className="profile__avatar-container">
                  <IonAvatar className="profile__avatar">
                    {user.avatar ? (
                      <img src={user.avatar} alt="Perfil" />
                    ) : (
                      <IonIcon icon={personOutline} />
                    )}
                  </IonAvatar>
                  <IonButton
                    fill="clear"
                    size="small"
                    className="profile__avatar-button"
                    onClick={handleUpdateAvatar}
                    aria-label="Actualizar foto de perfil"
                  >
                    <IonIcon icon={cameraOutline} />
                  </IonButton>
                </div>
                
                <div className="profile__header-info">
                  <h2>{user.name}</h2>
                  <p>{user.email}</p>
                  
                  <div className="profile__stats">
                  <div className="profile__stat">
                    <span className="profile__stat-value">{userStats.totalEvents}</span>
                    <span className="profile__stat-label">Eventos Creados</span>
                  </div>
                  <div className="profile__stat">
                    <span className="profile__stat-value">{userStats.upcomingEvents}</span>
                    <span className="profile__stat-label">Próximos</span>
                  </div>
                  </div>
                </div>
              </div>
            </IonCardContent>
          </IonCard>

          {/* Profile Information */}
          <IonCard className="profile__info-card">
            <IonCardHeader>
              <div className="profile__card-header">
                <IonCardTitle>Información del Perfil</IonCardTitle>
                {!isEditing ? (
                  <IonButton fill="clear" size="small" onClick={handleEditProfile}>
                    Editar
                  </IonButton>
                ) : null}
              </div>
            </IonCardHeader>
            
            <IonCardContent>
              <IonList>
                <IonItem>
                  <IonIcon icon={personOutline} slot="start" />
                  <IonLabel position="stacked">Nombre Completo</IonLabel>
                  {isEditing ? (
                    <IonInput
                      value={editedUser.name}
                      onIonInput={(e) => setEditedUser(prev => ({ ...prev, name: e.detail.value! }))}
                      placeholder="Ingresa tu nombre"
                    />
                  ) : (
                    <IonLabel>{user.name}</IonLabel>
                  )}
                </IonItem>
                
                <IonItem>
                  <IonIcon icon={mailOutline} slot="start" />
                  <IonLabel position="stacked">Correo Electrónico</IonLabel>
                  <IonLabel>{user.email}</IonLabel>
                </IonItem>
              </IonList>
              
              {isEditing && (
                <div className="profile__edit-actions">
                  <CustomButton
                    variant="secondary"
                    size="small"
                    onClick={handleCancelEdit}
                  >
                    Cancelar
                  </CustomButton>
                  <CustomButton
                    variant="primary"
                    size="small"
                    onClick={handleSaveProfile}
                  >
                    Guardar Cambios
                  </CustomButton>
                </div>
              )}
            </IonCardContent>
          </IonCard>

          {/* Event Categories Statistics */}
          {Object.keys(userStats.categoryCounts).length > 0 && (
            <IonCard className="profile__stats-card">
              <IonCardHeader>
                <IonCardTitle>
                  <IonIcon icon={statsChartOutline} />
                  Categorías de Eventos
                </IonCardTitle>
              </IonCardHeader>
              
              <IonCardContent>
                <div className="profile__category-stats">
                  {Object.entries(userStats.categoryCounts).map(([category, count]) => (
                    <IonChip
                      key={category}
                      color={getCategoryColor(category)}
                      className="profile__category-chip"
                    >
                      {getCategoryLabel(category)} ({count})
                    </IonChip>
                  ))}
                </div>
              </IonCardContent>
            </IonCard>
          )}

          {/* Quick Actions */}
          <IonCard className="profile__actions-card">
            <IonCardHeader>
              <IonCardTitle>Acciones Rápidas</IonCardTitle>
            </IonCardHeader>
            
            <IonCardContent>
              <div className="profile__actions">
                <CustomButton
                  variant="outline"
                  size="medium"
                  icon={calendarOutline}
                  onClick={() => history.push('/events')}
                  fullWidth
                >
                  Ver Mis Eventos
                </CustomButton>
                
                <CustomButton
                  variant="outline"
                  size="medium"
                  icon={settingsOutline}
                  onClick={() => history.push('/settings')}
                  fullWidth
                >
                  Configuraciones
                </CustomButton>
                
                <CustomButton
                  variant="danger"
                  size="medium"
                  icon={logOutOutline}
                  onClick={() => setShowLogoutAlert(true)}
                  fullWidth
                >
                  Cerrar Sesión
                </CustomButton>
              </div>
            </IonCardContent>
          </IonCard>
        </div>

        {/* Logout Confirmation */}
        <IonAlert
          isOpen={showLogoutAlert}
          onDidDismiss={() => setShowLogoutAlert(false)}
          header="Cerrar Sesión"
          message="¿Estás seguro de que quieres cerrar sesión?"
          buttons={[
            {
              text: 'Cancelar',
              role: 'cancel'
            },
            {
              text: 'Cerrar Sesión',
              role: 'destructive',
              handler: handleLogout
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

export default Profile;
