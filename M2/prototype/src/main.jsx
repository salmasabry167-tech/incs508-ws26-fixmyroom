import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import App from './App.jsx';
import './styles.css';
import './motion.css';
import './theme.css';
import './demo.css';
import './urgent.css';

createRoot(document.getElementById('root')).render(<App />);
