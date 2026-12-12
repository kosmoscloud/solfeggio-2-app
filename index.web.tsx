import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

const rootTag = document.getElementById('root');

if (!rootTag) {
  throw new Error('Missing web root element.');
}

createRoot(rootTag).render(<App />);
