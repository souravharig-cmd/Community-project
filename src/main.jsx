import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/global.css';
import { db } from './firebase';
import { ref, set } from 'firebase/database';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);

if (db) {
  set(ref(db, 'test/connection'), {
    message: 'Vite is successfully connected to Realtime Database!',
    time: new Date().toISOString()
  })
    .then(() => console.log('Database connection successful'))
    .catch((error) => console.error('Database write failed:', error));
}
