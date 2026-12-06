import { header, todayKicker, soon } from './common.js';

export default {
  tab: 'suivi',
  render(el) {
    el.innerHTML = header({ kicker: todayKicker(), title: 'Suivi' })
      + soon(5, 'Poids avec moyenne sur 7 jours, projection, mensurations, pas et bilan de la semaine.');
  },
};
