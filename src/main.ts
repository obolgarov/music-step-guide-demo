import { mount } from 'svelte';
import App from './app/App.svelte';
import './app/styles/global.css';

const appRoot = document.getElementById('app');
if (!appRoot) throw new Error('Missing #app element in index.html');

mount(App, { target: appRoot });
