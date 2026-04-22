import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';

// Assuming 'root' is the element where your app mounts
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* This is essential for routing to work */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);