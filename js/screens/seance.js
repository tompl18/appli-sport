import { header, todayKicker, soon } from './common.js';

export default {
  tab: 'seance',
  render(el) {
    el.innerHTML = header({ kicker: todayKicker(), title: 'Séance' })
      + soon(2, 'Séance du jour, exercice en cours avec chrono de repos, fin de séance, courbe par exercice, calendrier et records.');
  },
};
