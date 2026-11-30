import React from 'react';
import ReactDOM from 'react-dom/client';
import '@expressive-kit/theme/styles.css';
import '@expressive-kit/components/styles.css';
import './styles/app.css';
import { ExpressiveThemeProvider } from '@expressive-kit/theme';
import { SnackbarProvider } from '@expressive-kit/components';
import { App } from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ExpressiveThemeProvider defaultMode="light" defaultPalette="orchid">
      <SnackbarProvider>
        <App />
      </SnackbarProvider>
    </ExpressiveThemeProvider>
  </React.StrictMode>,
);
