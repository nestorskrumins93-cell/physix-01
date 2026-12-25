import '@fontsource/chakra-petch/400.css';
import '@fontsource/chakra-petch/500.css';
import '@fontsource/chakra-petch/600.css';
import '@fontsource/chakra-petch/700.css';
import './style.css';
import { initApp } from './modules/app';

// pēc vietnes atjaunināšanas vecās cilnes faili vairs neeksistē – ielādē jauno versiju (tikko atvērtu lapu ne, lai nesāktos cikls)
addEventListener('vite:preloadError', () => {
  if (navigator.onLine && performance.now() > 1e4) location.reload();
});
initApp();
