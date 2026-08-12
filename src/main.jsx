import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './index.css';
import { AuthProvider } from './context/AuthContext';

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <App />
      <Toaster position="bottom-right" toastOptions={{ style: { fontFamily: 'Outfit, sans-serif', fontSize: '14px' }, success: { iconTheme: { primary: '#0D9488', secondary: '#fff' } } }} />
    </AuthProvider>
  </BrowserRouter>
);
