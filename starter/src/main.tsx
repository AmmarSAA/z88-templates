import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { SITE_CONFIG } from './data/siteData';
import './styles.css';

// Colours come from the site's data at runtime ("css-vars" theme mode).
const root = document.documentElement.style;
root.setProperty('--primary', SITE_CONFIG.theme.primaryColor);
root.setProperty('--accent', SITE_CONFIG.theme.accentColor);
root.setProperty('--bg', SITE_CONFIG.theme.bgColor);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
