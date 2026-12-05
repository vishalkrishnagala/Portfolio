import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import './styles.css';
import './extra.css';

// No StrictMode: the WebGL scene and page effects are started once and must not double-mount.
createRoot(document.getElementById('root')).render(<App />);
