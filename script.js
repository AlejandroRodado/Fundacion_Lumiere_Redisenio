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

const historyTabs = [...document.querySelectorAll('[data-history-tab]')];
const historyPanels = [...document.querySelectorAll('[data-history-panel]')];

if (historyTabs.length && historyPanels.length) {
  const selectHistoryMoment = (selectedTab) => {
    const moment = selectedTab.dataset.historyTab;
    historyTabs.forEach((tab) => tab.setAttribute('aria-selected', String(tab === selectedTab)));
    historyPanels.forEach((panel) => {
      const selected = panel.dataset.historyPanel === moment;
      panel.hidden = !selected;
      panel.classList.toggle('is-active', selected);
    });
  };

  historyTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectHistoryMoment(tab));
    tab.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      let nextIndex = index;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % historyTabs.length;
      if (event.key === 'ArrowLeft') nextIndex = (index - 1 + historyTabs.length) % historyTabs.length;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = historyTabs.length - 1;
      historyTabs[nextIndex].focus();
      selectHistoryMoment(historyTabs[nextIndex]);
    });
  });
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const heroCarousel = document.querySelector('[data-hero-carousel]');

if (heroCarousel) {
  const hero = heroCarousel.closest('.home-hero');
  const slides = [...heroCarousel.querySelectorAll('[data-hero-slide]')];
  const dots = [...hero.querySelectorAll('[data-hero-dot]')];
  const caption = hero.querySelector('[data-hero-caption]');
  let activeSlide = 0;
  let carouselTimer;
  let touchStartX = 0;

  const showSlide = (nextIndex, restart = true) => {
    activeSlide = (nextIndex + slides.length) % slides.length;
    slides.forEach((slide, index) => {
      const selected = index === activeSlide;
      slide.classList.toggle('is-active', selected);
      slide.setAttribute('aria-hidden', String(!selected));
    });
    dots.forEach((dot, index) => {
      const selected = index === activeSlide;
      dot.classList.toggle('is-active', selected);
      if (selected) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    caption.textContent = slides[activeSlide].querySelector('figcaption').textContent;
    if (restart) startCarousel();
  };

  const stopCarousel = () => window.clearInterval(carouselTimer);
  const startCarousel = () => {
    stopCarousel();
    if (!reducedMotion.matches) {
      carouselTimer = window.setInterval(() => showSlide(activeSlide + 1, false), 4800);
    }
  };

  dots.forEach((dot) => dot.addEventListener('click', () => showSlide(Number(dot.dataset.heroDot))));
  hero.addEventListener('focusin', stopCarousel);
  hero.addEventListener('focusout', (event) => {
    if (!hero.contains(event.relatedTarget)) startCarousel();
  });
  hero.addEventListener('touchstart', (event) => {
    touchStartX = event.changedTouches[0].clientX;
    stopCarousel();
  }, { passive: true });
  hero.addEventListener('touchend', (event) => {
    const distance = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(distance) > 45) showSlide(activeSlide + (distance < 0 ? 1 : -1));
    else startCarousel();
  }, { passive: true });
  reducedMotion.addEventListener('change', startCarousel);
  startCarousel();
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

const productionHost = location.origin === 'https://www.fundacionlumiere.org' ||
  location.origin === 'https://fundacionlumiere.org';

for (const form of document.querySelectorAll('[data-contact-form]')) {
  const previewNote = form.querySelector('[data-form-preview]');
  const status = form.querySelector('[data-form-status]');
  const submitButton = form.querySelector('button[type="submit"]');
  previewNote.hidden = productionHost;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!productionHost) {
      status.textContent = 'Campos validados. El mensaje no se envía desde la vista previa.';
      return;
    }

    submitButton.disabled = true;
    status.textContent = 'Enviando…';
    const fields = new URLSearchParams(new FormData(form));

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: fields,
        mode: 'same-origin',
        redirect: 'error'
      });
      if (!response.ok) throw new Error('El servicio de contacto no está disponible.');

      const result = await response.text();
      if (!result.trim() || /<(?:!doctype|html|head|body)\b/i.test(result)) {
        throw new Error('El servidor no ha confirmado el envío.');
      }

      const message = new DOMParser().parseFromString(result, 'text/html');
      message.querySelectorAll('script,style').forEach((node) => node.remove());
      const reply = message.body.textContent.trim();
      if (!reply) throw new Error('El servidor no ha confirmado el envío.');
      status.textContent = reply;
    } catch (error) {
      status.textContent = 'No se ha podido confirmar el envío. Puedes contactar por teléfono o correo electrónico.';
    } finally {
      submitButton.disabled = false;
    }
  });
}
