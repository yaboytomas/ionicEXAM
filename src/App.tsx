import { Redirect, Route } from 'react-router-dom';
import {
  IonApp,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  setupIonicReact
} from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { 
  calendarOutline, 
  addCircleOutline, 
  personOutline, 
  settingsOutline,
  mapOutline 
} from 'ionicons/icons';

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Optional CSS utils that can be commented out */
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

/* Theme variables */
import './theme/variables.css';

/* Pages */
import EventsList from './pages/EventsList';
import CreateEvent from './pages/CreateEvent';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import EventMap from './pages/EventMap';
import Login from './pages/Login';

/* Context Providers */
import { AuthProvider } from './context/AuthContext';
import { EventProvider } from './context/EventContext';
import { DeviceProvider } from './context/DeviceContext';

/* Components */
import AccessibilityToolbar from './components/accessibility/AccessibilityToolbar';

/* Custom CSS for accessibility and enhanced UI */
import './App.css';

setupIonicReact();

const App: React.FC = () => (
  <IonApp>
    <AuthProvider>
      <EventProvider>
        <DeviceProvider>
          <IonReactRouter>
            <IonTabs>
              <IonRouterOutlet>
                <Route exact path="/login">
                  <Login />
                </Route>
                <Route exact path="/events">
                  <EventsList />
                </Route>
                <Route exact path="/create">
                  <CreateEvent />
                </Route>
                <Route path="/map">
                  <EventMap />
                </Route>
                <Route path="/profile">
                  <Profile />
                </Route>
                <Route path="/settings">
                  <Settings />
                </Route>
                <Route exact path="/">
                  <Redirect to="/events" />
                </Route>
              </IonRouterOutlet>
              
              {/* Accessibility Toolbar */}
              <AccessibilityToolbar />
              
              <IonTabBar slot="bottom" className="custom-tab-bar">
                <IonTabButton tab="events" href="/events" className="custom-tab-button">
                  <IonIcon aria-hidden="true" icon={calendarOutline} />
                  <IonLabel>Eventos</IonLabel>
                </IonTabButton>
                <IonTabButton tab="create" href="/create" className="custom-tab-button">
                  <IonIcon aria-hidden="true" icon={addCircleOutline} />
                  <IonLabel>Crear</IonLabel>
                </IonTabButton>
                <IonTabButton tab="map" href="/map" className="custom-tab-button">
                  <IonIcon aria-hidden="true" icon={mapOutline} />
                  <IonLabel>Mapa</IonLabel>
                </IonTabButton>
                <IonTabButton tab="profile" href="/profile" className="custom-tab-button">
                  <IonIcon aria-hidden="true" icon={personOutline} />
                  <IonLabel>Perfil</IonLabel>
                </IonTabButton>
                <IonTabButton tab="settings" href="/settings" className="custom-tab-button">
                  <IonIcon aria-hidden="true" icon={settingsOutline} />
                  <IonLabel>Ajustes</IonLabel>
                </IonTabButton>
              </IonTabBar>
            </IonTabs>
          </IonReactRouter>
        </DeviceProvider>
      </EventProvider>
    </AuthProvider>
  </IonApp>
);

export default App;
