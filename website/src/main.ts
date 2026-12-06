import { render } from '@solidjs/web';
import App from './App.solid';
import './styles/tokens.css';
import './styles/banig.css';
import './theme.css';

const app = document.getElementById('app');

if (app) {
  render(() => App(), app);
}
