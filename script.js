const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.site-nav');
const mobileLayout = window.matchMedia('(max-width: 900px)');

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

const oliveTabs = [...document.querySelectorAll('[data-olive-tab]')];
const olivePanels = [...document.querySelectorAll('[data-olive-panel]')];

if (oliveTabs.length && olivePanels.length) {
  const selectOlivePanel = (selectedTab, moveFocus = false) => {
    const selectedPanel = selectedTab.dataset.oliveTab;
    oliveTabs.forEach((tab) => {
      const selected = tab === selectedTab;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    olivePanels.forEach((panel) => {
      const selected = panel.dataset.olivePanel === selectedPanel;
      panel.hidden = !selected;
      panel.classList.toggle('is-active', selected);
    });
    if (moveFocus) selectedTab.focus();
  };

  oliveTabs.forEach((tab) => {
    tab.addEventListener('click', () => selectOlivePanel(tab));
    tab.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const activeIndex = oliveTabs.indexOf(tab);
      let nextIndex = activeIndex;
      if (event.key === 'ArrowRight') nextIndex = (activeIndex + 1) % oliveTabs.length;
      if (event.key === 'ArrowLeft') nextIndex = (activeIndex - 1 + oliveTabs.length) % oliveTabs.length;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = oliveTabs.length - 1;
      selectOlivePanel(oliveTabs[nextIndex], true);
    });
  });
}

function openLinkedDetails() {
  const target = document.getElementById(location.hash.slice(1));
  if (target instanceof HTMLDetailsElement) target.open = true;
}

window.addEventListener('hashchange', openLinkedDetails);
openLinkedDetails();

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const historyTabs = [...document.querySelectorAll('[data-history-tab]')];
const historyPanels = [...document.querySelectorAll('[data-history-panel]')];

if (historyTabs.length && historyPanels.length) {
  const progress = document.querySelector('[data-history-progress]');
  const current = document.querySelector('[data-history-current]');
  const total = document.querySelector('[data-history-total]');
  const previous = document.querySelector('[data-history-previous]');
  const next = document.querySelector('[data-history-next]');

  if (total) total.textContent = String(historyTabs.length);

  const selectHistoryMoment = (selectedTab, moveFocus = false, scrollTab = true) => {
    const moment = selectedTab.dataset.historyTab;
    const activeIndex = historyTabs.indexOf(selectedTab);
    historyTabs.forEach((tab, index) => {
      const selected = tab === selectedTab;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      tab.classList.toggle('is-past', index < activeIndex);
    });
    historyPanels.forEach((panel) => {
      const selected = panel.dataset.historyPanel === moment;
      panel.hidden = !selected;
      panel.classList.toggle('is-active', selected);
    });
    if (progress) progress.style.width = `${(activeIndex / (historyTabs.length - 1)) * 100}%`;
    if (current) current.textContent = String(activeIndex + 1);
    if (previous) previous.disabled = activeIndex === 0;
    if (next) next.disabled = activeIndex === historyTabs.length - 1;
    if (scrollTab) selectedTab.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
    if (moveFocus) selectedTab.focus();
  };

  historyTabs.forEach((tab) => {
    tab.addEventListener('click', () => selectHistoryMoment(tab));
    tab.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const activeIndex = historyTabs.indexOf(tab);
      let nextIndex = activeIndex;
      if (event.key === 'ArrowRight') nextIndex = (activeIndex + 1) % historyTabs.length;
      if (event.key === 'ArrowLeft') nextIndex = (activeIndex - 1 + historyTabs.length) % historyTabs.length;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = historyTabs.length - 1;
      selectHistoryMoment(historyTabs[nextIndex], true);
    });
  });

  previous?.addEventListener('click', () => {
    const activeIndex = historyTabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true');
    selectHistoryMoment(historyTabs[Math.max(0, activeIndex - 1)], true);
  });

  next?.addEventListener('click', () => {
    const activeIndex = historyTabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true');
    selectHistoryMoment(historyTabs[Math.min(historyTabs.length - 1, activeIndex + 1)], true);
  });

  const selectLinkedHistoryMoment = () => {
    const linkedTab = historyTabs.find((tab) => `#${tab.id}` === window.location.hash);
    if (!linkedTab) return false;
    selectHistoryMoment(linkedTab, false, false);
    return true;
  };

  selectLinkedHistoryMoment() || selectHistoryMoment(historyTabs.find((tab) => tab.getAttribute('aria-selected') === 'true') || historyTabs[0], false, false);
  window.addEventListener('hashchange', selectLinkedHistoryMoment);
}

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

const counters = document.querySelectorAll('[data-count]');
if (counters.length) {
  const formatCounter = (element, value) => element.hasAttribute('data-plain') ? String(value) : new Intl.NumberFormat('es-ES').format(value);
  const runCounter = (element) => {
    if (element.dataset.counted === 'true') return;
    element.dataset.counted = 'true';
    const target = Number(element.dataset.count);
    if (reducedMotion.matches) { element.textContent = formatCounter(element, target); return; }
    const start = performance.now();
    const duration = 1350;
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = formatCounter(element, Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      runCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }), { threshold: .55 });
    counters.forEach((counter) => counterObserver.observe(counter));
    window.addEventListener('scroll', () => counters.forEach((counter) => {
      if (counter.dataset.counted === 'true') return;
      if (counter.getBoundingClientRect().bottom < innerHeight * .15) runCounter(counter);
    }), { passive: true });
  } else counters.forEach(runCounter);
}

const galleryDialog = document.querySelector('[data-gallery-dialog]');
if (galleryDialog) {
  const galleryImage = galleryDialog.querySelector('img');
  const galleryCaption = galleryDialog.querySelector('[data-gallery-caption]');
  document.querySelectorAll('[data-gallery-open]').forEach((button) => button.addEventListener('click', () => {
    galleryImage.src = button.dataset.galleryOpen;
    galleryImage.alt = button.dataset.galleryAlt;
    galleryCaption.textContent = button.dataset.galleryAlt;
    galleryDialog.showModal();
  }));
  galleryDialog.querySelector('[data-gallery-close]').addEventListener('click', () => galleryDialog.close());
  galleryDialog.addEventListener('click', (event) => { if (event.target === galleryDialog) galleryDialog.close(); });
}

const mapCopy = document.querySelector('[data-map-copy]');
document.querySelectorAll('.map-pin').forEach((pin) => pin.addEventListener('click', () => {
  document.querySelectorAll('.map-pin').forEach((item) => item.classList.toggle('is-active', item === pin));
  if (mapCopy) {
    mapCopy.querySelector('strong').textContent = pin.dataset.mapTitle;
    mapCopy.querySelector('span').textContent = pin.dataset.mapText;
  }
}));

const worldCopy = document.querySelector('[data-world-copy]');
const worldStops = [...document.querySelectorAll('[data-world-stop]')];
if (worldCopy && worldStops.length) {
  const selectWorldStop = (selected, moveFocus = false) => {
    worldStops.forEach((stop) => {
      const active = stop === selected;
      stop.classList.toggle('is-active', active);
      stop.setAttribute('aria-pressed', String(active));
    });
    worldCopy.querySelector('strong').textContent = selected.dataset.worldTitle;
    worldCopy.querySelector('span').textContent = selected.dataset.worldText;
    worldCopy.classList.remove('is-changing');
    void worldCopy.offsetWidth;
    worldCopy.classList.add('is-changing');
    if (moveFocus) selected.focus();
  };
  worldStops.forEach((stop, index) => {
    stop.addEventListener('click', () => selectWorldStop(stop));
    stop.addEventListener('keydown', (event) => {
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      let nextIndex = index;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % worldStops.length;
      if (event.key === 'ArrowLeft') nextIndex = (index - 1 + worldStops.length) % worldStops.length;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = worldStops.length - 1;
      selectWorldStop(worldStops[nextIndex], true);
    });
  });
}

const cinecitoGuide = document.querySelector('[data-cinecito-guide]');
if (cinecitoGuide) {
  const trigger = cinecitoGuide.querySelector('.cinecito-guide-trigger');
  const guideMenu = cinecitoGuide.querySelector('.cinecito-guide-menu');
  trigger.addEventListener('click', () => {
    const open = trigger.getAttribute('aria-expanded') === 'true';
    trigger.setAttribute('aria-expanded', String(!open));
    guideMenu.hidden = open;
  });

  guideMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button > 0) return;
    event.preventDefault();
    guideMenu.querySelectorAll('a').forEach((item) => {
      const selected = item === link;
      item.classList.toggle('is-selected', selected);
      if (selected) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    });
    window.setTimeout(() => { location.href = link.href; }, reducedMotion.matches ? 0 : 260);
  }));
  document.addEventListener('click', (event) => {
    if (cinecitoGuide.contains(event.target)) return;
    trigger.setAttribute('aria-expanded', 'false');
    guideMenu.hidden = true;
  });
}

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const entranceObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('motion-entered');
      entranceObserver.unobserve(entry.target);
    }
  }, { threshold: .12 });

  const elements = document.querySelectorAll('.project-card, .story-photo, .steps > li, .timeline > li, .values-manifesto-grid article, .impact-grid article, .olive-highlights article, .olive-person, .olive-agreement-grid article, .olive-cause-groups article, .founder-grid figure, .archive-shot, .activity-map, .tv-poster');
  elements.forEach((element) => entranceObserver.observe(element));
}

if (!reducedMotion.matches && window.matchMedia('(pointer: fine)').matches) {
  const glowSurfaces = document.querySelectorAll('.values-manifesto-grid article, .impact-grid article, .olive-highlights article, .olive-person, .olive-agreement-grid article, .olive-cause-groups article, .archive-shot, .activity-map');
  glowSurfaces.forEach((surface) => {
    surface.classList.add('pointer-glow');
    surface.addEventListener('pointermove', (event) => {
      const bounds = surface.getBoundingClientRect();
      surface.style.setProperty('--glow-x', `${event.clientX - bounds.left}px`);
      surface.style.setProperty('--glow-y', `${event.clientY - bounds.top}px`);
    });
  });

  const magneticActions = document.querySelectorAll('.button, .history-control, .filter-buttons button, .olive-tabs button');
  magneticActions.forEach((action) => {
    action.classList.add('magnetic-action');
    action.addEventListener('pointermove', (event) => {
      const bounds = action.getBoundingClientRect();
      const x = (event.clientX - bounds.left - bounds.width / 2) * .09;
      const y = (event.clientY - bounds.top - bounds.height / 2) * .12;
      action.style.setProperty('--magnet-x', `${x.toFixed(2)}px`);
      action.style.setProperty('--magnet-y', `${y.toFixed(2)}px`);
    });
    action.addEventListener('pointerleave', () => {
      action.style.removeProperty('--magnet-x');
      action.style.removeProperty('--magnet-y');
    });
  });
}

const mailLinks = [...document.querySelectorAll('a[href^="mailto:"]')];

if (mailLinks.length) {
  const emailAddress = 'organizacion@fundacionlumiere.org';
  let pickerDialog = document.querySelector('[data-mail-picker]');

  if (!pickerDialog) {
    pickerDialog = document.createElement('dialog');
    pickerDialog.className = 'mail-picker-dialog';
    pickerDialog.setAttribute('data-mail-picker', '');
    pickerDialog.setAttribute('aria-label', 'Elegir aplicación de correo');
    pickerDialog.innerHTML = `
      <div class="mail-picker-box">
        <button type="button" class="mail-picker-close" data-mail-close aria-label="Cerrar selector">×</button>
        <p class="section-label">Enviar correo</p>
        <h3>¿Cómo quieres escribirnos?</h3>
        <p class="mail-picker-address">${emailAddress}</p>
        <div class="mail-picker-options">
          <a class="button button-primary" data-mail-native href="#">App de correo del dispositivo</a>
          <a class="button button-dark-outline" data-mail-gmail target="_blank" rel="noopener noreferrer" href="#">Abrir en Gmail (web)</a>
          <a class="button button-dark-outline" data-mail-outlook target="_blank" rel="noopener noreferrer" href="#">Abrir en Outlook (web)</a>
          <button type="button" class="button button-dark-outline" data-mail-copy>Copiar dirección</button>
        </div>
        <p class="mail-picker-feedback" data-mail-feedback role="status" aria-live="polite"></p>
      </div>
    `;
    document.body.appendChild(pickerDialog);
  }

  const nativeLink = pickerDialog.querySelector('[data-mail-native]');
  const gmailLink = pickerDialog.querySelector('[data-mail-gmail]');
  const outlookLink = pickerDialog.querySelector('[data-mail-outlook]');
  const copyButton = pickerDialog.querySelector('[data-mail-copy]');
  const closeButton = pickerDialog.querySelector('[data-mail-close]');
  const feedback = pickerDialog.querySelector('[data-mail-feedback]');

  const parseMailto = (href) => {
    try {
      const url = new URL(href);
      const to = decodeURIComponent(url.pathname || emailAddress).trim() || emailAddress;
      const subject = url.searchParams.get('subject') || '';
      const body = url.searchParams.get('body') || '';
      return { to, subject, body };
    } catch {
      return { to: emailAddress, subject: '', body: '' };
    }
  };

  mailLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();

      const { to, subject, body } = parseMailto(link.getAttribute('href') || '');
      pickerDialog.querySelector('.mail-picker-address').textContent = to;
      feedback.textContent = '';

      nativeLink.href = link.getAttribute('href') || `mailto:${to}`;

      const gmailUrl = new URL('https://mail.google.com/mail/');
      gmailUrl.searchParams.set('view', 'cm');
      gmailUrl.searchParams.set('fs', '1');
      gmailUrl.searchParams.set('to', to);
      if (subject) gmailUrl.searchParams.set('su', subject);
      if (body) gmailUrl.searchParams.set('body', body);
      gmailLink.href = gmailUrl.toString();

      const outlookUrl = new URL('https://outlook.live.com/mail/0/deeplink/compose');
      outlookUrl.searchParams.set('to', to);
      if (subject) outlookUrl.searchParams.set('subject', subject);
      if (body) outlookUrl.searchParams.set('body', body);
      outlookLink.href = outlookUrl.toString();

      copyButton.dataset.email = to;

      if (typeof pickerDialog.showModal === 'function') {
        pickerDialog.showModal();
      } else {
        window.location.href = nativeLink.href;
      }
    });
  });

  copyButton.addEventListener('click', async () => {
    const targetEmail = copyButton.dataset.email || emailAddress;
    try {
      await navigator.clipboard.writeText(targetEmail);
      feedback.textContent = `Dirección copiada: ${targetEmail}`;
    } catch {
      feedback.textContent = `Copia manualmente: ${targetEmail}`;
    }
  });

  closeButton.addEventListener('click', () => pickerDialog.close());
  pickerDialog.addEventListener('click', (event) => {
    if (event.target === pickerDialog) pickerDialog.close();
  });
}