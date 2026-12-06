import { header, todayKicker, soon } from './common.js';

export default {
  tab: 'repas',
  render(el) {
    el.innerHTML = header({ kicker: todayKicker(), title: 'Repas' })
      + soon(3, 'Recettes simples, planning de la semaine et liste de courses générée automatiquement.');
  },
};
