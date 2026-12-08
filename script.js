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
  hero.addEventListener('mouseenter', stopCarousel);
  hero.addEventListener('mouseleave', startCarousel);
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

/* Vídeo de entrada a la historia de la Fundación */
const historyLinks = document.querySelectorAll('a[href$="historia.html"]');

if (historyLinks.length && !location.pathname.endsWith('/historia.html')) {
  const historyTransition = document.createElement('div');
  historyTransition.className = 'history-transition';
  historyTransition.hidden = true;
  historyTransition.setAttribute('role', 'dialog');
  historyTransition.setAttribute('aria-label', 'Introducción a la historia de Fundación Lumière');
  historyTransition.innerHTML = `
    <video preload="auto" playsinline aria-hidden="true">
      <source src="assets/fundacion-lumiere-intro.mp4" type="video/mp4">
    </video>
    <button class="history-transition-skip" type="button">Saltar introducción</button>`;
  document.body.append(historyTransition);

  const historyVideo = historyTransition.querySelector('video');
  const skipHistoryIntro = historyTransition.querySelector('button');
  let historyDestination = 'historia.html';
  let historyFallback;

  const enterHistory = () => {
    window.clearTimeout(historyFallback);
    location.href = historyDestination;
  };

  historyVideo.addEventListener('ended', enterHistory);
  historyVideo.addEventListener('error', enterHistory);
  skipHistoryIntro.addEventListener('click', enterHistory);

  historyLinks.forEach((link) => {
    link.addEventListener('click', async (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank') return;
      if (reducedMotion.matches) return;

      event.preventDefault();
      historyDestination = link.href;
      document.documentElement.classList.add('history-transition-running');
      historyTransition.hidden = false;
      historyVideo.currentTime = 0;
      historyVideo.muted = false;
      historyVideo.volume = .42;
      requestAnimationFrame(() => historyTransition.classList.add('is-visible'));
      skipHistoryIntro.focus({ preventScroll: true });
      historyFallback = window.setTimeout(enterHistory, 6500);

      try {
        await historyVideo.play();
      } catch {
        historyVideo.muted = true;
        try { await historyVideo.play(); }
        catch { enterHistory(); }
      }
    });
  });
}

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
