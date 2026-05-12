import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Apply theme before render to prevent flash
const theme = localStorage.getItem('theme');
if (theme === 'dark') document.documentElement.classList.add('dark');
else if (theme === 'light') document.documentElement.classList.remove('dark');
else if (window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.add('dark');

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
