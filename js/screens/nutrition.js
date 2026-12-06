import { header, todayKicker, soon } from './common.js';

export default {
  tab: 'nutrition',
  render(el) {
    el.innerHTML = header({ kicker: todayKicker(), title: 'Nutrition' })
      + soon(4, 'Compteurs calories, protéines et eau, journal du jour, favoris au gramme et scan de code-barres.');
  },
};
