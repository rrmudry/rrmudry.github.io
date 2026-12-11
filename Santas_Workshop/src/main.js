import './styles/main.css';
import { GameEngine } from './game/GameEngine.js';

window.addEventListener('DOMContentLoaded', () => {
  window.__game = new GameEngine();
});
