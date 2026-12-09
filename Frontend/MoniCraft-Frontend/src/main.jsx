import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import './styles/globals.css';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { SectionsProvider } from './context/SectionsContext.jsx';
import { HomeProvider } from './context/HomeContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <SectionsProvider>
          <HomeProvider>
            <App />
          </HomeProvider>
        </SectionsProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);