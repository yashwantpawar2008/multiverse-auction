import './styles.css';
import { Bg3D } from './scene/bg3d';
import { BudgetDraftApp } from './ui/app';

const bgRoot = document.getElementById('bg-root')!;
const appRoot = document.getElementById('app-root')!;

const bg = new Bg3D(bgRoot);
const app = new BudgetDraftApp(appRoot, bg);

const params = new URLSearchParams(window.location.search);
const autoRoom = params.get('room');
if (autoRoom) {
  app.autoJoinFromUrl(autoRoom);
}
