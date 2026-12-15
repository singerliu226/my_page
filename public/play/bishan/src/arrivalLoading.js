import { bindArrivalPrelude } from './arrivalPrelude.js';

const root = document.getElementById('status');
const params = new URLSearchParams(location.search);
if (root && !params.has('show') && !params.has('shot')) {
  const prelude = bindArrivalPrelude(root);
  root.addEventListener('arrival:ready', () => {
    prelude.stop();
    setTimeout(() => prelude.destroy(), 320);
  }, { once: true });
}
