const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.site-nav');
const mobileLayout = window.matchMedia('(max-width: 680px)');

menu.hidden = false;

function closeMenu(restoreFocus = false) {
  menu.setAttribute('aria-expanded', 'false');
  if (restoreFocus && mobileLayout.matches) menu.focus();
}

menu.addEventListener('click', () => {
  const expanded = menu.getAttribute('aria-expanded') === 'true';
  menu.setAttribute('aria-expanded', String(!expanded));
});

navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeMenu();
});

mobileLayout.addEventListener('change', () => closeMenu());

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu(true);
  }
});

const filters = document.querySelector('.filter-buttons');

if (filters) {
  const buttons = filters.querySelectorAll('button[data-filter]');
  const cards = document.querySelectorAll('.project-card[data-category]');
  const status = document.querySelector('[data-filter-status]');
  filters.hidden = false;

  filters.addEventListener('click', (event) => {
    const selected = event.target.closest('button[data-filter]');
    if (!selected) return;

    buttons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button === selected));
    });

    const category = selected.dataset.filter;
    let visible = 0;
    cards.forEach((card) => {
      card.hidden = category !== 'all' && card.dataset.category !== category;
      if (!card.hidden) visible += 1;
    });

    status.textContent = visible === 1 ? '1 proyecto visible.' : `${visible} proyectos visibles.`;
  });
}

function openLinkedDetails() {
  const target = document.getElementById(location.hash.slice(1));
  if (target instanceof HTMLDetailsElement) target.open = true;
}

window.addEventListener('hashchange', openLinkedDetails);
openLinkedDetails();

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const hero = document.querySelector('.home-hero');
const motionButton = hero?.querySelector('.motion-toggle');

if (motionButton) {
  let motionPaused = false;

  function updateHeroMotion() {
    motionButton.hidden = reducedMotion.matches;
    hero.classList.toggle('motion-enabled', !motionPaused && !reducedMotion.matches);
    motionButton.textContent = motionPaused ? 'Reanudar luces' : 'Pausar luces';
  }

  motionButton.addEventListener('click', () => {
    motionPaused = !motionPaused;
    updateHeroMotion();
  });

  reducedMotion.addEventListener('change', updateHeroMotion);
  updateHeroMotion();
}

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const entranceObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('motion-entered');
      entranceObserver.unobserve(entry.target);
    }
  }, { threshold: .12 });

  const elements = document.querySelectorAll('.project-card, .story-photo, .steps > li, .timeline > li');
  elements.forEach((element) => entranceObserver.observe(element));
}
