import { render } from 'preact';
import { App } from './App.jsx';
import './index.css';

const mountEl =
  document.getElementById('app') ||
  document.getElementById('root') ||
  (() => {
    const el = document.createElement('div');
    el.id = 'app';
    document.body.appendChild(el);
    return el;
  })();

render(<App />, mountEl);
