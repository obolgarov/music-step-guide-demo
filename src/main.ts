import { mount } from 'svelte';
import App from './app/App.svelte';
import { createDependencies } from './app/createDependencies';
import './app/styles/global.css';

const appRoot = document.getElementById('app');
if (!appRoot) throw new Error('Missing #app element in index.html');

const dependencies = await createDependencies();
mount(App, { target: appRoot, props: { dependencies } });
