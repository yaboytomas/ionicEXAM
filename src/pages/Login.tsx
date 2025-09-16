import React, { useState, useEffect } from 'react';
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
  IonIcon,
  IonToast
} from '@ionic/react';
import { personOutline, mailOutline, lockClosedOutline, eyeOutline, eyeOffOutline, calendarOutline } from 'ionicons/icons';
import { useAuth } from '../context/AuthContext';
import { useHistory } from 'react-router-dom';
import CustomButton from '../components/common/CustomButton';
import './Login.css';

/**
 * Login Page - Demonstrates Authentication Integration:
 * 1. Form validation and user feedback
 * 2. State management for authentication
 * 3. Secure password handling
 * 4. Navigation based on auth state
 * 5. Accessibility features
 */

const Login: React.FC = () => {
  const { login, register, isAuthenticated, isLoading } = useAuth();
  const history = useHistory();

  const [isRegistering, setIsRegistering] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastColor, setToastColor] = useState<'success' | 'danger'>('success');

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      history.push('/events');
    }
  }, [isAuthenticated, history]);

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (isRegistering && !formData.name.trim()) {
      newErrors.name = 'El nombre es requerido';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'El correo electrónico es requerido';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Por favor ingresa un correo electrónico válido';
    }

    if (!formData.password) {
      newErrors.password = 'La contraseña es requerida';
    } else if (formData.password.length < 6) {
      newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      let success = false;
      
      if (isRegistering) {
        success = await register({
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
          preferences: {
            notifications: true,
            theme: 'auto',
            language: 'es'
          }
        });
        
        if (success) {
          setToastMessage('¡Cuenta creada exitosamente!');
          setToastColor('success');
        }
      } else {
        success = await login(formData.email.trim(), formData.password);
        
        if (success) {
          setToastMessage('¡Bienvenido de vuelta!');
          setToastColor('success');
        }
      }

      if (success) {
        setShowToast(true);
        // Navigation will happen via useEffect when isAuthenticated changes
      } else {
        setToastMessage(isRegistering ? 'Error al crear la cuenta' : 'Correo electrónico o contraseña incorrectos');
        setToastColor('danger');
        setShowToast(true);
      }
    } catch (error) {
      console.error('Auth error:', error);
      setToastMessage('Ocurrió un error. Por favor intenta de nuevo.');
      setToastColor('danger');
      setShowToast(true);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const toggleMode = () => {
    setIsRegistering(!isRegistering);
    setErrors({});
    setFormData(prev => ({ ...prev, name: '' }));
  };

  return (
    <IonPage>
      <IonHeader translucent>
        <IonToolbar>
          <IonTitle>Gestor de Eventos</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="login-content">
        <div className="login-container">
          <div className="login-header">
            <IonIcon icon={calendarOutline} className="login-logo" />
            <h1>Gestor de Eventos</h1>
            <p>Gestiona tus eventos con facilidad</p>
          </div>

          <IonCard className="login-card">
            <IonCardHeader>
              <IonCardTitle className="login-card-title">
                {isRegistering ? 'Crear Cuenta' : 'Bienvenido de Vuelta'}
              </IonCardTitle>
            </IonCardHeader>

            <IonCardContent>
              <div className="login-form">
                {/* Name Field - Only for Registration */}
                {isRegistering && (
                  <IonItem className={`login-item ${errors.name ? 'login-item--error' : ''}`}>
                    <IonIcon icon={personOutline} slot="start" className="login-icon" />
                    <IonLabel position="stacked">Nombre Completo *</IonLabel>
                    <IonInput
                      value={formData.name}
                      onIonInput={(e) => handleInputChange('name', e.detail.value!)}
                      placeholder="Ingresa tu nombre completo"
                      type="text"
                      autocomplete="name"
                      aria-describedby={errors.name ? 'name-error' : undefined}
                    />
                    {errors.name && (
                      <div id="name-error" className="login-error">{errors.name}</div>
                    )}
                  </IonItem>
                )}

                {/* Email Field */}
                <IonItem className={`login-item ${errors.email ? 'login-item--error' : ''}`}>
                  <IonIcon icon={mailOutline} slot="start" className="login-icon" />
                  <IonLabel position="stacked">Correo Electrónico *</IonLabel>
                  <IonInput
                    value={formData.email}
                    onIonInput={(e) => handleInputChange('email', e.detail.value!)}
                    placeholder="Ingresa tu correo electrónico"
                    type="email"
                    autocomplete="email"
                    aria-describedby={errors.email ? 'email-error' : undefined}
                  />
                  {errors.email && (
                    <div id="email-error" className="login-error">{errors.email}</div>
                  )}
                </IonItem>

                {/* Password Field */}
                <IonItem className={`login-item ${errors.password ? 'login-item--error' : ''}`}>
                  <IonIcon icon={lockClosedOutline} slot="start" className="login-icon" />
                  <IonLabel position="stacked">Contraseña *</IonLabel>
                  <IonInput
                    value={formData.password}
                    onIonInput={(e) => handleInputChange('password', e.detail.value!)}
                    placeholder="Ingresa tu contraseña"
                    type={showPassword ? 'text' : 'password'}
                    autocomplete={isRegistering ? 'new-password' : 'current-password'}
                    aria-describedby={errors.password ? 'password-error' : undefined}
                  />
                  <IonIcon
                    icon={showPassword ? eyeOffOutline : eyeOutline}
                    slot="end"
                    className="login-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    role="button"
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    tabIndex={0}
                  />
                  {errors.password && (
                    <div id="password-error" className="login-error">{errors.password}</div>
                  )}
                </IonItem>

                {/* Submit Button */}
                <div className="login-actions">
                  <CustomButton
                    variant="primary"
                    size="large"
                    fullWidth
                    onClick={handleSubmit}
                    loading={isLoading}
                    ariaLabel={isRegistering ? 'Crear cuenta' : 'Iniciar sesión'}
                  >
                    {isRegistering ? 'Crear Cuenta' : 'Iniciar Sesión'}
                  </CustomButton>
                </div>

                {/* Toggle Mode */}
                <div className="login-toggle">
                  <p>
                    {isRegistering ? '¿Ya tienes una cuenta?' : '¿No tienes una cuenta?'}{' '}
                    <button
                      type="button"
                      className="login-toggle-button"
                      onClick={toggleMode}
                      aria-label={isRegistering ? 'Cambiar a iniciar sesión' : 'Cambiar a crear cuenta'}
                    >
                      {isRegistering ? 'Iniciar Sesión' : 'Crear Cuenta'}
                    </button>
                  </p>
                </div>
              </div>
            </IonCardContent>
          </IonCard>

        </div>

        {/* Toast for User Feedback */}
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

export default Login;
