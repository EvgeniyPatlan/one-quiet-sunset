import '@fontsource/baloo-2/latin-500.css';
import '@fontsource/baloo-2/latin-700.css';
import '@fontsource/baloo-2/latin-800.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import './style.css';
import { MYSQL_LEVELS } from './content/mysql';
import { forcedLevels } from './dev';
import { drawCamp } from './game/draw';
import { mountApp } from './ui/app';

const root = document.getElementById('app');
if (!root) throw new Error('Missing #app element');
const draw = () => drawCamp(MYSQL_LEVELS, Math.random);
const forced = import.meta.env.DEV ? forcedLevels(location.search, MYSQL_LEVELS) : undefined;
mountApp(root, { levels: forced ?? draw(), rng: Math.random, redraw: draw });
