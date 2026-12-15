import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Capture beforeinstallprompt early so React never misses it during mount
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  (window as unknown as { __deferredInstallPrompt?: Event }).__deferredInstallPrompt = e;
  window.dispatchEvent(new CustomEvent('pwa-prompt-ready'));
});

// Register service worker immediately so slides and images cache for offline use
registerSW({immediate: true});

createRoot(document.getElementById('root')!).render(<App />);
