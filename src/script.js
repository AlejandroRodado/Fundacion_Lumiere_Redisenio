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

const documentaryReader = document.querySelector('[data-documentary-reader]');

if (documentaryReader) {
  const volumes = {
    foundation: {
      title: 'Fundación Lumière · 1995–2005',
      shortTitle: 'Fundación Lumière',
      total: 41,
      directory: 'volumen-1',
      chapters: [
        [1, 'Portada'], [2, 'Índice y objetivos'], [4, 'Jornadas de cine y valores'],
        [7, 'Aulas de cine'], [10, 'Festivales y cortometrajes'], [13, 'Reconocimientos'],
        [15, 'Solidaridad'], [18, 'Cinecito y el teatro'], [21, 'Personalidades'],
        [34, 'Eventos'], [39, 'Ediciones y patronato']
      ]
    },
    cinecito: {
      title: 'De Cinecito a Euromultiocio · 1993–2005',
      shortTitle: 'De Cinecito a Euromultiocio',
      total: 29,
      directory: 'volumen-2',
      chapters: [
        [1, 'Portada'], [2, 'Índice'], [3, 'La promesa'], [4, 'Cinecito nace'],
        [6, 'Cinecito se presenta'], [7, 'Mascota del cine'], [9, 'Cinecito se promociona'],
        [13, 'Cinecito líder'], [14, 'La Ciudad del Cine de Cantabria'],
        [19, 'Promociones'], [26, 'Empresas colaboradoras'], [27, 'Vehículos históricos']
      ]
    }
  };

  const volumeButtons = [...documentaryReader.querySelectorAll('[data-book-volume]')];
  const previousButtons = [...documentaryReader.querySelectorAll('[data-book-previous]')];
  const nextButtons = [...documentaryReader.querySelectorAll('[data-book-next]')];
  const book = documentaryReader.querySelector('[data-book]');
  const shell = documentaryReader.querySelector('[data-book-shell]');
  const leftPage = documentaryReader.querySelector('[data-book-left]');
  const rightPage = documentaryReader.querySelector('[data-book-right]');
  const turningPage = documentaryReader.querySelector('[data-book-turning]');
  const chapterSelect = documentaryReader.querySelector('[data-book-chapter]');
  const pageStatus = documentaryReader.querySelector('[data-book-page-status]');
  const volumeTitle = documentaryReader.querySelector('[data-book-volume-title]');
  const progress = documentaryReader.querySelector('[data-book-progress]');
  const zoomButton = documentaryReader.querySelector('[data-book-zoom]');
  const fullscreenButton = documentaryReader.querySelector('[data-book-fullscreen]');
  const zoomDialog = document.querySelector('[data-book-dialog]');
  const zoomPages = zoomDialog?.querySelector('[data-book-dialog-pages]');
  const closeZoomButton = zoomDialog?.querySelector('[data-book-dialog-close]');
  const mobileBook = window.matchMedia('(max-width: 760px)');

  let activeVolume = 'foundation';
  let currentPage = 1;
  let isTurning = false;
  let pointerStartX = null;

  const pageUrl = (page) => {
    const volume = volumes[activeVolume];
    return `../assets/memoria-documental/${volume.directory}/pagina-${String(page).padStart(2, '0')}.webp`;
  };

  const lastDesktopStart = () => {
    const total = volumes[activeVolume].total;
    if (total <= 1) return 1;
    return total % 2 === 0 ? total : total - 1;
  };

  const normalisePage = (page) => {
    const total = volumes[activeVolume].total;
    const safePage = Math.min(total, Math.max(1, Number(page) || 1));
    if (mobileBook.matches || safePage === 1) return safePage;
    return safePage % 2 === 0 ? safePage : safePage - 1;
  };

  const visiblePages = (page = currentPage) => {
    const total = volumes[activeVolume].total;
    if (mobileBook.matches) return [page];
    if (page === 1) return [null, 1];
    return [page, page + 1 <= total ? page + 1 : null];
  };

  const setStaticPage = (element, page, side) => {
    const image = element.querySelector('img');
    const number = element.querySelector('.book-page-number');
    element.classList.toggle('is-empty', !page);
    element.setAttribute('aria-hidden', String(!page));
    if (!page) {
      image.removeAttribute('src');
      image.alt = '';
      if (number) number.textContent = '';
      return;
    }
    image.src = pageUrl(page);
    image.alt = `Página ${page} de ${volumes[activeVolume].total} del volumen ${volumes[activeVolume].title}`;
    if (number) number.textContent = String(page);
    element.dataset.page = String(page);
    element.dataset.side = side;
  };

  const setTurningFace = (selector, page) => {
    const image = turningPage.querySelector(selector);
    if (!page) {
      image.removeAttribute('src');
      image.alt = '';
      return;
    }
    image.src = pageUrl(page);
    image.alt = '';
  };

  const updateChapterSelection = () => {
    const chapters = volumes[activeVolume].chapters;
    const chapter = [...chapters].reverse().find(([page]) => page <= currentPage) || chapters[0];
    chapterSelect.value = String(chapter[0]);
  };

  const preloadAround = () => {
    const total = volumes[activeVolume].total;
    const candidates = mobileBook.matches
      ? [currentPage - 1, currentPage + 1]
      : [currentPage - 2, currentPage + 2, currentPage + 3];
    candidates.filter((page) => page >= 1 && page <= total).forEach((page) => {
      const image = new Image();
      image.src = pageUrl(page);
    });
  };

  const updateControls = () => {
    const volume = volumes[activeVolume];
    const pages = visiblePages().filter(Boolean);
    const canGoBack = currentPage > 1;
    const canGoForward = mobileBook.matches ? currentPage < volume.total : currentPage < lastDesktopStart();
    previousButtons.forEach((button) => { button.disabled = !canGoBack || isTurning; });
    nextButtons.forEach((button) => { button.disabled = !canGoForward || isTurning; });
    volumeTitle.textContent = volume.shortTitle;
    pageStatus.textContent = pages.length === 2
      ? `Páginas ${pages[0]}–${pages[1]} de ${volume.total}`
      : `Página ${pages[0]} de ${volume.total}`;
    progress.style.width = `${(Math.max(...pages) / volume.total) * 100}%`;
    book.setAttribute('aria-label', `${volume.title}. ${pageStatus.textContent}`);
    updateChapterSelection();
  };

  const renderBook = () => {
    currentPage = normalisePage(currentPage);
    const pages = visiblePages();
    if (mobileBook.matches) {
      setStaticPage(leftPage, null, 'left');
      setStaticPage(rightPage, pages[0], 'right');
    } else {
      setStaticPage(leftPage, pages[0], 'left');
      setStaticPage(rightPage, pages[1], 'right');
    }
    updateControls();
    preloadAround();
  };

  const finishTurn = (targetPage) => {
    currentPage = targetPage;
    isTurning = false;
    turningPage.classList.remove('is-forward', 'is-backward');
    setTurningFace('.book-turn-front img', null);
    setTurningFace('.book-turn-back img', null);
    renderBook();
  };

  const turnTo = (targetPage, direction) => {
    if (isTurning || targetPage === currentPage) return;
    targetPage = normalisePage(targetPage);
    const currentPages = visiblePages();
    const targetPages = visiblePages(targetPage);

    if (reducedMotion.matches) {
      currentPage = targetPage;
      renderBook();
      return;
    }

    isTurning = true;
    updateControls();
    turningPage.classList.remove('is-forward', 'is-backward');

    if (mobileBook.matches) {
      setStaticPage(rightPage, targetPages[0], 'right');
      setTurningFace('.book-turn-front img', currentPages[0]);
      setTurningFace('.book-turn-back img', targetPages[0]);
    } else if (direction === 'forward') {
      setStaticPage(leftPage, currentPages[0], 'left');
      setStaticPage(rightPage, targetPages[1], 'right');
      setTurningFace('.book-turn-front img', currentPages[1]);
      setTurningFace('.book-turn-back img', targetPages[0]);
    } else {
      setStaticPage(leftPage, targetPages[0], 'left');
      setStaticPage(rightPage, currentPages[1], 'right');
      setTurningFace('.book-turn-front img', currentPages[0]);
      setTurningFace('.book-turn-back img', targetPages[1]);
    }

    let completed = false;
    const complete = () => {
      if (completed) return;
      completed = true;
      finishTurn(targetPage);
    };
    turningPage.addEventListener('animationend', complete, { once: true });
    window.setTimeout(complete, 950);
    requestAnimationFrame(() => turningPage.classList.add(direction === 'forward' ? 'is-forward' : 'is-backward'));
  };

  const goNext = () => {
    const volume = volumes[activeVolume];
    if (mobileBook.matches) {
      if (currentPage < volume.total) turnTo(currentPage + 1, 'forward');
      return;
    }
    if (currentPage < lastDesktopStart()) turnTo(currentPage === 1 ? 2 : currentPage + 2, 'forward');
  };

  const goPrevious = () => {
    if (currentPage <= 1) return;
    if (mobileBook.matches) {
      turnTo(currentPage - 1, 'backward');
      return;
    }
    turnTo(currentPage <= 2 ? 1 : currentPage - 2, 'backward');
  };

  const populateChapters = () => {
    chapterSelect.replaceChildren();
    volumes[activeVolume].chapters.forEach(([page, label]) => {
      const option = document.createElement('option');
      option.value = String(page);
      option.textContent = `${label} · pág. ${page}`;
      chapterSelect.appendChild(option);
    });
  };

  const selectVolume = (key, moveFocus = false) => {
    if (!volumes[key] || isTurning) return;
    activeVolume = key;
    currentPage = 1;
    volumeButtons.forEach((button) => {
      const selected = button.dataset.bookVolume === key;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
      if (selected && moveFocus) button.focus();
    });
    populateChapters();
    renderBook();
  };

  const openZoom = () => {
    if (!zoomDialog || !zoomPages) return;
    zoomPages.replaceChildren();
    visiblePages().filter(Boolean).forEach((page) => {
      const image = document.createElement('img');
      image.src = pageUrl(page);
      image.alt = `Página ${page} de ${volumes[activeVolume].title}`;
      image.width = 707;
      image.height = 1000;
      zoomPages.appendChild(image);
    });
    if (typeof zoomDialog.showModal === 'function') zoomDialog.showModal();
  };

  previousButtons.forEach((button) => button.addEventListener('click', goPrevious));
  nextButtons.forEach((button) => button.addEventListener('click', goNext));

  volumeButtons.forEach((button) => {
    button.addEventListener('click', () => selectVolume(button.dataset.bookVolume));
    button.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const index = volumeButtons.indexOf(button);
      let nextIndex = index;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % volumeButtons.length;
      if (event.key === 'ArrowLeft') nextIndex = (index - 1 + volumeButtons.length) % volumeButtons.length;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = volumeButtons.length - 1;
      selectVolume(volumeButtons[nextIndex].dataset.bookVolume, true);
    });
  });

  chapterSelect.addEventListener('change', () => {
    currentPage = normalisePage(Number(chapterSelect.value));
    renderBook();
  });

  book.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight' || event.key === 'PageDown') { event.preventDefault(); goNext(); }
    if (event.key === 'ArrowLeft' || event.key === 'PageUp') { event.preventDefault(); goPrevious(); }
    if (event.key === 'Home') { event.preventDefault(); currentPage = 1; renderBook(); }
    if (event.key === 'End') { event.preventDefault(); currentPage = mobileBook.matches ? volumes[activeVolume].total : lastDesktopStart(); renderBook(); }
  });

  book.addEventListener('pointerdown', (event) => { pointerStartX = event.clientX; });
  book.addEventListener('pointerup', (event) => {
    if (pointerStartX === null) return;
    const distance = event.clientX - pointerStartX;
    pointerStartX = null;
    if (Math.abs(distance) < 45) return;
    if (distance < 0) goNext(); else goPrevious();
  });
  book.addEventListener('pointercancel', () => { pointerStartX = null; });

  zoomButton?.addEventListener('click', openZoom);
  closeZoomButton?.addEventListener('click', () => zoomDialog.close());
  zoomDialog?.addEventListener('click', (event) => { if (event.target === zoomDialog) zoomDialog.close(); });

  fullscreenButton?.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await documentaryReader.requestFullscreen();
    } catch { /* El navegador puede bloquear la pantalla completa. */ }
  });
  document.addEventListener('fullscreenchange', () => {
    if (fullscreenButton) fullscreenButton.textContent = document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa';
  });

  const handleBookModeChange = () => {
    currentPage = normalisePage(currentPage);
    renderBook();
  };
  if (typeof mobileBook.addEventListener === 'function') mobileBook.addEventListener('change', handleBookModeChange);
  else mobileBook.addListener(handleBookModeChange);

  populateChapters();
  renderBook();
}
