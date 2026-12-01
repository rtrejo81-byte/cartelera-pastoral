/* =========================================================
   Detalles litúrgicos de temporada
   ---------------------------------------------------------
   Se activan solos según la fecha y no tocan los datos.
   ========================================================= */

import { icon } from './icons.js';

const SEASONS = {
  advent: {
    label: 'Adviento',
    title: 'Preparando el camino',
    text: 'Un tiempo para esperar, orar y preparar el corazón en familia.',
    icon: 'star',
    image: 'assets/img/adviento-corona.svg',
    alt: 'Corona de Adviento',
  },
  christmas: {
    label: 'Navidad',
    title: 'Dios con nosotros',
    text: 'Que la luz de Belén llene de paz nuestros hogares y nuestras reuniones.',
    icon: 'star',
    image: 'assets/img/navidad-estrella.svg',
    alt: 'Estrella de Navidad',
  },
  epiphany: {
    label: 'Reyes Magos',
    title: 'Sigamos la luz',
    text: 'Como los magos, caminemos juntos hacia el Señor y compartamos lo que tenemos.',
    icon: 'crown',
    image: 'assets/img/reyes-coronas.svg',
    alt: 'Coronas de los Reyes Magos',
  },
  candelaria: {
    label: 'Candelaria',
    title: 'La luz de la familia',
    text: 'Presentamos al Niño y renovamos la confianza en Dios, junto a María y José.',
    icon: 'candle',
    image: 'assets/img/candelaria-vela.svg',
    alt: 'Vela de la Candelaria',
  },
};

export function currentSeason(date = new Date()) {
  const month = date.getMonth();
  const day = date.getDate();
  const year = date.getFullYear();

  // El Adviento empieza el domingo que cae entre el 27 de noviembre y el 3 de diciembre.
  if (month === 10) {
    const nov27 = new Date(year, 10, 27);
    const adventStart = 27 + ((7 - nov27.getDay()) % 7);
    if (day >= adventStart) return { id: 'advent', ...SEASONS.advent };
  }
  if (month === 11 && day < 25) return { id: 'advent', ...SEASONS.advent };

  if ((month === 11 && day >= 25) || (month === 0 && day <= 5)) {
    return { id: 'christmas', ...SEASONS.christmas };
  }

  if ((month === 0 && day >= 6) || (month === 1 && day === 1)) {
    return { id: 'epiphany', ...SEASONS.epiphany };
  }

  if (month === 1 && day >= 2 && day <= 8) {
    return { id: 'candelaria', ...SEASONS.candelaria };
  }

  return null;
}

export function seasonBanner(date = new Date()) {
  const season = currentSeason(date);
  if (!season) return '';

  return `
    <section class="season-strip" data-season="${season.id}" aria-label="${season.label}">
      <div class="wrap season-inner">
        ${
          season.image
            ? `<img class="season-art" src="${season.image}" alt="${season.alt || season.label}" loading="eager">`
            : `<span class="season-glyph">${icon(season.icon, 24)}</span>`
        }
        <div class="season-copy">
          <p class="season-label">${season.label}</p>
          <p><b>${season.title}.</b> ${season.text}</p>
          ${season.id === 'advent' ? '<span class="season-countdown" data-adviento-countdown>Preparando la Navidad</span>' : ''}
        </div>
        <a class="season-link" href="#/calendario">Ver actividades ${icon('arrow-right', 14)}</a>
      </div>
    </section>`;
}

/** Texto de la cuenta regresiva hasta el 25 de diciembre, 00:00 de El Salvador. */
export function adventCountdownText(date = new Date()) {
  const target = new Date(`${date.getFullYear()}-12-25T00:00:00-06:00`);
  const diff = target.getTime() - date.getTime();
  if (diff <= 0) return 'Hoy celebramos Navidad';

  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);

  if (days > 0) return `Faltan ${days} ${days === 1 ? 'día' : 'días'} y ${hours} h`;
  if (hours > 0) return `Faltan ${hours} h y ${minutes} min`;
  return `Faltan ${minutes} min`;
}

let adventCountdownTimer = null;

/** Actualiza la cuenta regresiva si existe en la portada. */
export function startAdventCountdown() {
  if (adventCountdownTimer) {
    clearInterval(adventCountdownTimer);
    adventCountdownTimer = null;
  }

  const element = document.querySelector('[data-adviento-countdown]');
  if (!element) return;

  const update = () => {
    if (!element.isConnected) {
      clearInterval(adventCountdownTimer);
      adventCountdownTimer = null;
      return;
    }
    element.textContent = adventCountdownText();
  };

  update();
  adventCountdownTimer = setInterval(update, 60 * 1000);
}
