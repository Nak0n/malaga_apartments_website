const isEn = document.documentElement.lang.toLowerCase().startsWith('en');

const UI_TEXT = isEn
  ? {
      defaultAlt: 'El Faro Apartment – Costa del Sol',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
      prevBanner: 'Previous banner photo',
      nextBanner: 'Next banner photo',
      photoLabel: (i) => `Photo ${i}`,
      formatCount: (n) => (n === 1 ? '1 photo' : `${n} photos`)
    }
  : {
      defaultAlt: 'Apartament El Faro – Costa del Sol',
      openMenu: 'Otwórz menu',
      closeMenu: 'Zamknij menu',
      prevBanner: 'Poprzednie zdjęcie banera',
      nextBanner: 'Następne zdjęcie banera',
      photoLabel: (i) => `Zdjęcie ${i}`,
      formatCount: (n) => {
        if (n === 1) return '1 zdjęcie';
        if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) {
          return `${n} zdjęcia`;
        }
        return `${n} zdjęć`;
      }
    };

// Czyste adresy URL: na serwerze linki prowadzą do folderów ("/", "/en/"),
// a lokalnie (file://) dopisujemy "index.html", bo bez serwera folder nie otwiera strony.
(function initCleanUrls() {
  if (window.location.protocol === 'file:') {
    document.querySelectorAll('.lang-switch a[href$="/"]').forEach((link) => {
      link.setAttribute('href', link.getAttribute('href') + 'index.html');
    });
    return;
  }

  if (/\/index\.html$/i.test(window.location.pathname)) {
    const cleanPath = window.location.pathname.replace(/index\.html$/i, '');
    history.replaceState(null, '', cleanPath + window.location.search + window.location.hash);
  }
})();

// Menu mobilne (hamburger)
(function initMobileMenu() {
  const header = document.querySelector('header');
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.getElementById('navMenu');
  if (!header || !toggle || !menu) return;

  function setOpen(open) {
    header.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? UI_TEXT.closeMenu : UI_TEXT.openMenu);
  }

  toggle.addEventListener('click', () => {
    setOpen(!header.classList.contains('menu-open'));
  });

  menu.querySelectorAll('nav a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('click', (e) => {
    if (header.classList.contains('menu-open') && !header.contains(e.target)) {
      setOpen(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 900) setOpen(false);
  });
})();

function attachHorizontalSwipe(element, { onPrev, onNext, onStart, onEnd }) {
  let startX = null;
  let startY = null;

  element.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      if (onStart) onStart();
    },
    { passive: true }
  );

  element.addEventListener(
    'touchend',
    (e) => {
      if (startX === null || startY === null || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      startX = null;
      startY = null;

      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (dx < 0) onNext();
        else onPrev();
      }
      if (onEnd) onEnd();
    },
    { passive: true }
  );

  element.addEventListener(
    'touchcancel',
    () => {
      startX = null;
      startY = null;
      if (onEnd) onEnd();
    },
    { passive: true }
  );
}

// Górny baner: automatyczny pokaz slajdów (płynne przenikanie co data-interval ms)
(function initTopBanner() {
  const banner = document.getElementById('top');
  const placeholder = document.getElementById('bannerPlaceholder');
  if (!banner) return;

  const intervalMs = Math.max(1500, Number(banner.dataset.interval) || 5000);
  const rawPhotos = (banner.dataset.photos || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (!rawPhotos.length) return;

  const slidesByOrder = new Array(rawPhotos.length).fill(null);
  let loadedSlides = [];
  let currentSlide = 0;
  let timerId = null;
  let dotsWrap = null;
  let prevBtn = null;
  let nextBtn = null;

  function goToSlide(index) {
    if (!loadedSlides.length) return;
    currentSlide = (index + loadedSlides.length) % loadedSlides.length;
    loadedSlides.forEach((img, i) => {
      img.classList.toggle('is-active', i === currentSlide);
    });
    if (dotsWrap) {
      Array.from(dotsWrap.children).forEach((dot, i) => {
        dot.classList.toggle('is-active', i === currentSlide);
      });
    }
  }

  function startAutoplay() {
    stopAutoplay();
    if (loadedSlides.length > 1) {
      timerId = setInterval(() => {
        if (!document.hidden) {
          goToSlide(currentSlide + 1);
        }
      }, intervalMs);
    }
  }

  function stopAutoplay() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function syncControls() {
    loadedSlides = slidesByOrder.filter(Boolean);
    if (!loadedSlides.length) return;

    if (loadedSlides.length === 1) {
      goToSlide(0);
      return;
    }

    if (!dotsWrap) {
      dotsWrap = document.createElement('div');
      dotsWrap.className = 'banner-dots';
      banner.appendChild(dotsWrap);

      prevBtn = document.createElement('button');
      prevBtn.className = 'banner-nav banner-prev';
      prevBtn.setAttribute('aria-label', UI_TEXT.prevBanner);
      prevBtn.innerHTML = '&#8249;';
      prevBtn.addEventListener('click', () => {
        goToSlide(currentSlide - 1);
        startAutoplay();
      });

      nextBtn = document.createElement('button');
      nextBtn.className = 'banner-nav banner-next';
      nextBtn.setAttribute('aria-label', UI_TEXT.nextBanner);
      nextBtn.innerHTML = '&#8250;';
      nextBtn.addEventListener('click', () => {
        goToSlide(currentSlide + 1);
        startAutoplay();
      });

      banner.appendChild(prevBtn);
      banner.appendChild(nextBtn);
    }

    dotsWrap.innerHTML = '';
    loadedSlides.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.className = 'banner-dot' + (idx === currentSlide ? ' is-active' : '');
      dot.setAttribute('aria-label', UI_TEXT.photoLabel(idx + 1));
      dot.addEventListener('click', () => {
        goToSlide(idx);
        startAutoplay();
      });
      dotsWrap.appendChild(dot);
    });

    goToSlide(currentSlide);
    startAutoplay();
  }

  let restLoaded = false;

  function loadSlide(entry, idx) {
    const [src, altText] = entry.split('|').map((p) => p.trim());
    const img = document.createElement('img');
    img.className = 'banner-slide';
    img.alt = altText || UI_TEXT.defaultAlt;
    img.decoding = 'async';
    if (idx === 0) img.fetchPriority = 'high';

    img.addEventListener('load', () => {
      if (img.naturalWidth <= 0) return;
      if (placeholder) placeholder.style.display = 'none';
      banner.insertBefore(img, banner.firstChild);
      slidesByOrder[idx] = img;
      syncControls();
      if (idx === 0) loadRemainingSlides();
    });

    img.addEventListener('error', () => {
      img.remove();
      if (idx === 0) loadRemainingSlides();
    });

    img.src = src;
  }

  function loadRemainingSlides() {
    if (restLoaded) return;
    restLoaded = true;
    rawPhotos.slice(1).forEach((entry, offset) => loadSlide(entry, offset + 1));
  }

  loadSlide(rawPhotos[0], 0);
  setTimeout(loadRemainingSlides, 400);

  banner.addEventListener('mouseenter', stopAutoplay);
  banner.addEventListener('mouseleave', startAutoplay);

  attachHorizontalSwipe(banner, {
    onPrev: () => {
      if (loadedSlides.length > 1) goToSlide(currentSlide - 1);
    },
    onNext: () => {
      if (loadedSlides.length > 1) goToSlide(currentSlide + 1);
    },
    onStart: () => {
      if (loadedSlides.length > 1) stopAutoplay();
    },
    onEnd: startAutoplay
  });
})();

const buttons = document.querySelectorAll('.filter-btn');
const slots = document.querySelectorAll('.photo-slot');

buttons.forEach((btn) => {
  btn.addEventListener('click', () => {
    buttons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;

    slots.forEach((slot) => {
      if (filter === 'all' || slot.dataset.cat === filter) {
        slot.classList.remove('hidden');
      } else {
        slot.classList.add('hidden');
      }
    });
  });
});

// Obsługa albumów w galerii i lightboxa
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lbImg');
const lbTitle = document.getElementById('lbTitle');
const lbDesc = document.getElementById('lbDesc');
const lbClose = document.getElementById('lbClose');
const lbPrev = document.getElementById('lbPrev');
const lbNext = document.getElementById('lbNext');
let currentAlbum = [];
let currentTitle = '';
let currentDefaultDesc = '';
let currentIndex = 0;

function parseAlbumPhotos(slot) {
  const raw = slot.dataset.photos;
  if (raw && raw.trim()) {
    return raw
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean)
      .map((entry) => {
        const [src, caption] = entry.split('|').map((part) => part.trim());
        return { src, caption: caption || '' };
      });
  }
  const cover = slot.querySelector('img');
  return cover ? [{ src: cover.getAttribute('src'), caption: '' }] : [];
}

lbImg.addEventListener('load', () => {
  lbImg.style.opacity = '1';
});

function showLightboxImage(index) {
  if (!currentAlbum.length) return;
  currentIndex = (index + currentAlbum.length) % currentAlbum.length;
  const item = currentAlbum[currentIndex];
  const desc = item.caption || currentDefaultDesc;

  lbImg.style.opacity = '0.35';
  lbImg.src = item.src;
  if (lbImg.complete && lbImg.naturalWidth > 0) {
    lbImg.style.opacity = '1';
  }
  lbImg.alt = item.caption || currentTitle;
  lbTitle.textContent = currentTitle;
  lbDesc.textContent =
    currentAlbum.length > 1
      ? `${desc ? desc + ' · ' : ''}${currentIndex + 1} / ${currentAlbum.length}`
      : desc;
  lbPrev.style.display = currentAlbum.length > 1 ? 'flex' : 'none';
  lbNext.style.display = currentAlbum.length > 1 ? 'flex' : 'none';
}

function openAlbumLightbox(slot) {
  const photos = parseAlbumPhotos(slot);
  if (!photos.length) return;
  currentAlbum = photos;
  currentTitle = slot.querySelector('.photo-meta strong')?.textContent || '';
  currentDefaultDesc = slot.querySelector('.photo-meta small')?.textContent || '';
  showLightboxImage(0);
  lightbox.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.classList.add('hidden');
  document.body.style.overflow = '';
}

slots.forEach((slot) => {
  const img = slot.querySelector('img');
  const media = slot.querySelector('.photo-media');
  const photos = parseAlbumPhotos(slot);

  if (media && photos.length > 1) {
    const badge = document.createElement('span');
    badge.className = 'album-badge';
    badge.textContent = `📷 ${UI_TEXT.formatCount(photos.length)}`;
    media.appendChild(badge);
  }

  if (!img) return;

  const markLoaded = () => {
    if (img.naturalWidth > 0) {
      slot.classList.add('has-photo');
    }
  };

  if (img.complete) {
    markLoaded();
  } else {
    img.addEventListener('load', markLoaded);
  }

  slot.addEventListener('click', () => {
    if (slot.classList.contains('has-photo')) {
      openAlbumLightbox(slot);
    }
  });
});

lbClose.addEventListener('click', closeLightbox);
lbPrev.addEventListener('click', () => showLightboxImage(currentIndex - 1));
lbNext.addEventListener('click', () => showLightboxImage(currentIndex + 1));

lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox || e.target.classList.contains('lightbox-content')) {
    closeLightbox();
  }
});

attachHorizontalSwipe(lightbox, {
  onPrev: () => {
    if (currentAlbum.length > 1) showLightboxImage(currentIndex - 1);
  },
  onNext: () => {
    if (currentAlbum.length > 1) showLightboxImage(currentIndex + 1);
  }
});

document.addEventListener('keydown', (e) => {
  if (lightbox.classList.contains('hidden')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') showLightboxImage(currentIndex - 1);
  if (e.key === 'ArrowRight') showLightboxImage(currentIndex + 1);
});

