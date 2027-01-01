import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import ErrorBoundary from './components/ErrorBoundary';

window.__VITE_ENV__ = import.meta.env;
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary sectionName="AP Care">
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
