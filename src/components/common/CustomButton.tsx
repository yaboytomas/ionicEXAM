import React from 'react';
import { IonButton, IonIcon, IonRippleEffect } from '@ionic/react';
import './CustomButton.css';

/**
 * CustomButton - Demonstrates UI Design Principles:
 * 1. Visual Hierarchy - Size variants and emphasis levels
 * 2. Balance - Proper spacing and proportions
 * 3. Contrast - Color variations for accessibility
 * 4. Rhythm - Consistent styling patterns
 * 5. Proportion - Harmonious size relationships
 */

interface CustomButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'outline';
  size?: 'small' | 'medium' | 'large';
  icon?: string;
  iconPosition?: 'start' | 'end';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  ariaLabel?: string;
  testId?: string;
}

const CustomButton: React.FC<CustomButtonProps> = ({
  children,
  onClick,
  variant = 'primary',
  size = 'medium',
  icon,
  iconPosition = 'start',
  disabled = false,
  loading = false,
  fullWidth = false,
  ariaLabel,
  testId
}) => {
  const handleClick = () => {
    if (!disabled && !loading && onClick) {
      onClick();
    }
  };

  const buttonClass = [
    'custom-button',
    `custom-button--${variant}`,
    `custom-button--${size}`,
    fullWidth ? 'custom-button--full-width' : '',
    loading ? 'custom-button--loading' : '',
    disabled ? 'custom-button--disabled' : ''
  ].filter(Boolean).join(' ');

  return (
    <IonButton
      className={buttonClass}
      onClick={handleClick}
      disabled={disabled || loading}
      aria-label={ariaLabel || (typeof children === 'string' ? children : undefined)}
      data-testid={testId}
    >
      {loading && (
        <div className="custom-button__spinner">
          <div className="spinner"></div>
        </div>
      )}
      
      {!loading && icon && iconPosition === 'start' && (
        <IonIcon 
          icon={icon} 
          className="custom-button__icon custom-button__icon--start" 
          aria-hidden="true"
        />
      )}
      
      <span className="custom-button__content">
        {children}
      </span>
      
      {!loading && icon && iconPosition === 'end' && (
        <IonIcon 
          icon={icon} 
          className="custom-button__icon custom-button__icon--end" 
          aria-hidden="true"
        />
      )}
      
      <IonRippleEffect />
    </IonButton>
  );
};

export default CustomButton;
