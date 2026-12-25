(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  // Sticky navigation, mobile drawer and reading progress.
  const header = $('.site-header');
  const menu = $('.nav-links');
  const toggle = $('.menu-toggle');
  const progress = $('.scroll-progress');
  const updateScroll = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle('scrolled', window.scrollY > 16);
    if (progress) progress.style.width = `${scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0}%`;
  };
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const isOpen = menu.classList.toggle('open');
      document.body.classList.toggle('menu-open', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.textContent = isOpen ? '×' : '☰';
    });
    $$('.nav-links a').forEach(link => link.addEventListener('click', () => {
      menu.classList.remove('open');
      document.body.classList.remove('menu-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.textContent = '☰';
    }));
  }

  // Scroll-in reveals; content remains visible when reduced motion is preferred.
  const revealItems = $$('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }), { threshold: .12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach(item => observer.observe(item));
  } else revealItems.forEach(item => item.classList.add('is-visible'));

  // Current year.
  $$('[data-year]').forEach(node => node.textContent = new Date().getFullYear());

  // Interactive homepage hero: category selector updates the service spotlight.
  const hero = $('.home-hero');
  if (hero) {
    const tabs = $$('[data-hero-category]', hero);
    const spotlight = $('#heroSpotlight', hero);
    const image = $('#heroCategoryImage', hero);
    const kicker = $('#heroCategoryKicker', hero);
    const title = $('#heroCategoryTitle', hero);
    const description = $('#heroCategoryDescription', hero);
    const link = $('#heroCategoryLink', hero);

    const heroCategories = {
      hair: {
        kicker: '01 / Signature hair care',
        title: 'Hair, thoughtfully styled.',
        description: 'Precision cuts, fresh washes and styling shaped around your personal look.',
        image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=460&q=82',
        alt: 'A stylist creating a polished haircut',
        href: 'book.html?service=Hair%20Care',
        linkText: 'Explore hair services'
      },
      skin: {
        kicker: '02 / Skin rituals',
        title: 'A moment for your skin.',
        description: 'Facials, clean-ups and considered skin treatments for a refreshed feel.',
        image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=460&q=82',
        alt: 'A relaxing professional facial treatment',
        href: 'book.html?service=Skin%20%26%20Beauty',
        linkText: 'Explore skin services'
      },
      grooming: {
        kicker: '03 / Grooming details',
        title: 'The details make the look.',
        description: 'Clean shaves, beard care and precise finishing for a polished appearance.',
        image: 'https://images.unsplash.com/photo-1503919005314-30d93d07d823?auto=format&fit=crop&w=460&q=82',
        alt: 'A professional beard grooming service',
        href: 'book.html?service=Beard%20%26%20Grooming',
        linkText: 'Explore grooming'
      },
      beauty: {
        kicker: '04 / Beauty finishing',
        title: 'Care in every finishing touch.',
        description: 'Threading, waxing and hand & foot care, all in one considered menu.',
        image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=460&q=82',
        alt: 'A professional manicure and nail care service',
        href: 'services.html#service-menu',
        linkText: 'Explore beauty services'
      }
    };

    const activateHeroCategory = (key, focusTab = false) => {
      const item = heroCategories[key];
      if (!item || !spotlight || !image || !kicker || !title || !description || !link) return;

      tabs.forEach(tab => {
        const active = tab.dataset.heroCategory === key;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-pressed', String(active));
        if (active && focusTab) tab.focus();
      });

      spotlight.classList.add('is-changing');
      window.setTimeout(() => {
        image.src = item.image;
        image.alt = item.alt;
        kicker.textContent = item.kicker;
        title.textContent = item.title;
        description.textContent = item.description;
        link.href = item.href;
        link.innerHTML = `${item.linkText} <span aria-hidden="true">→</span>`;
        spotlight.classList.remove('is-changing');
      }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 140);
    };

    tabs.forEach(tab => {
      tab.addEventListener('click', () => activateHeroCategory(tab.dataset.heroCategory));
      tab.addEventListener('keydown', event => {
        if (!['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(event.key)) return;
        event.preventDefault();
        const currentIndex = tabs.indexOf(tab);
        const delta = (event.key === 'ArrowDown' || event.key === 'ArrowRight') ? 1 : -1;
        const next = tabs[(currentIndex + delta + tabs.length) % tabs.length];
        activateHeroCategory(next.dataset.heroCategory, true);
      });
    });

    // Subtle pointer parallax on desktop only; no effect on touch or reduced-motion devices.
    const canParallax = window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (canParallax) {
      let frame = 0;
      hero.addEventListener('pointermove', event => {
        if (frame) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const bounds = hero.getBoundingClientRect();
          const x = (event.clientX - bounds.left) / bounds.width - .5;
          const y = (event.clientY - bounds.top) / bounds.height - .5;
          hero.style.setProperty('--hero-shift-x', `${(x * -10).toFixed(2)}px`);
          hero.style.setProperty('--hero-shift-y', `${(y * -7).toFixed(2)}px`);
          hero.style.setProperty('--hero-glow-x', `${(50 + (x + .5) * 50).toFixed(1)}%`);
          hero.style.setProperty('--hero-glow-y', `${(35 + (y + .5) * 35).toFixed(1)}%`);
        });
      }, { passive: true });
      hero.addEventListener('pointerleave', () => {
        if (frame) cancelAnimationFrame(frame);
        hero.style.setProperty('--hero-shift-x', '0px');
        hero.style.setProperty('--hero-shift-y', '0px');
        hero.style.setProperty('--hero-glow-x', '78%');
        hero.style.setProperty('--hero-glow-y', '42%');
      });
    }

    // Ensure the default tab has a matching visual state when the page loads.
    const initialTab = tabs.find(tab => tab.getAttribute('aria-pressed') === 'true') || tabs[0];
    if (initialTab) activateHeroCategory(initialTab.dataset.heroCategory);
  }

  // Category chips filter service cards on the services page.
  const filterButtons = $$('.filter-btn[data-filter]');
  const serviceCards = $$('.service-card[data-category]');
  filterButtons.forEach(button => button.addEventListener('click', () => {
    filterButtons.forEach(btn => {
      const active = btn === button;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    const filter = button.dataset.filter;
    serviceCards.forEach(card => {
      const show = filter === 'all' || card.dataset.category.split(' ').includes(filter);
      card.hidden = !show;
    });
  }));

  // Pricing category menu: scroll to each table and highlight the selected category.
  const categoryLinks = $$('.price-category[data-target]');
  categoryLinks.forEach(button => button.addEventListener('click', () => {
    const target = document.getElementById(button.dataset.target);
    if (!target) return;
    categoryLinks.forEach(item => item.classList.toggle('active', item === button));
    target.hidden = false;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));

  // Search filters the salon price list without changing or hiding service category context.
  const priceSearch = $('#priceSearch');
  if (priceSearch) {
    priceSearch.addEventListener('input', () => {
      const query = priceSearch.value.trim().toLocaleLowerCase();
      let totalVisible = 0;
      $$('.price-panel').forEach(panel => {
        let visibleRows = 0;
        $$('tbody tr', panel).forEach(row => {
          const match = !query || row.textContent.toLocaleLowerCase().includes(query);
          row.hidden = !match;
          if (match) visibleRows++;
        });
        panel.hidden = visibleRows === 0;
        totalVisible += visibleRows;
      });
      const noResults = $('#priceNoResults');
      if (noResults) noResults.hidden = totalVisible !== 0;
    });
  }

  // Lookbook lightbox.
  const lightbox = $('.lightbox');
  if (lightbox) {
    const image = $('img', lightbox);
    const close = $('.lightbox-close', lightbox);
    const closeLightbox = () => { lightbox.classList.remove('open'); document.body.style.overflow = ''; };
    $$('.gallery-item').forEach(item => item.addEventListener('click', event => {
      event.preventDefault();
      const source = $('img', item);
      if (!source || !image) return;
      image.src = source.src;
      image.alt = source.alt;
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    }));
    close?.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', event => { if (event.target === lightbox) closeLightbox(); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape') closeLightbox(); });
  }

  // Contact form opens a pre-filled WhatsApp message. No details are sent to a server.
  const contactForm = $('#contactForm');
  contactForm?.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(contactForm);
    const message = `Hello Muse & Hue,\n\nName: ${data.get('name')}\nPhone: ${data.get('phone')}\nEmail: ${data.get('email') || 'Not provided'}\nMessage: ${data.get('message')}`;
    window.open(`https://wa.me/919073706968?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
  });

  // Booking wizard with service, stylist, date/time and contact details.
  const bookingForm = $('#bookingForm');
  if (bookingForm) {
    const steps = $$('.booking-step', bookingForm);
    const indicators = $$('.step', bookingForm);
    const alertBox = $('.form-alert', bookingForm);
    let current = 0;
    let chosenService = new URLSearchParams(location.search).get('service') || '';
    const showStep = index => {
      current = Math.max(0, Math.min(index, steps.length - 1));
      steps.forEach((step, i) => step.hidden = i !== current);
      indicators.forEach((step, i) => {
        step.classList.toggle('active', i === current);
        step.classList.toggle('done', i < current);
      });
      if (alertBox) alertBox.classList.remove('show');
    };
    $$('.choice[data-service]', bookingForm).forEach(choice => {
      if (chosenService && chosenService.toLowerCase() === choice.dataset.service.toLowerCase()) choice.classList.add('selected');
      choice.addEventListener('click', () => {
        $$('.choice[data-service]', bookingForm).forEach(item => item.classList.remove('selected'));
        choice.classList.add('selected');
        chosenService = choice.dataset.service;
      });
    });
    $$('.booking-next', bookingForm).forEach(button => button.addEventListener('click', () => {
      if (current === 0 && !chosenService) return showAlert('Please select a service category to continue.');
      if (current === 1) {
        const date = $('[name="date"]', bookingForm)?.value;
        const time = $('[name="time"]', bookingForm)?.value;
        if (!date || !time) return showAlert('Please choose your preferred date and time.');
      }
      showStep(current + 1);
    }));
    $$('.booking-back', bookingForm).forEach(button => button.addEventListener('click', () => showStep(current - 1)));
    function showAlert(message) { if (alertBox) { alertBox.textContent = message; alertBox.classList.add('show'); } }
    bookingForm.addEventListener('submit', event => {
      event.preventDefault();
      const data = new FormData(bookingForm);
      if (!data.get('name') || !data.get('phone')) return showAlert('Please enter your name and mobile number.');
      const message = `Hello Muse & Hue, I would like to request an appointment.\n\nService: ${chosenService}\nStylist: ${data.get('stylist') || 'Any available'}\nPreferred date: ${data.get('date')}\nPreferred time: ${data.get('time')}\nName: ${data.get('name')}\nMobile: ${data.get('phone')}\nEmail: ${data.get('email') || 'Not provided'}\nNotes: ${data.get('notes') || 'None'}\n\nPlease confirm availability.`;
      window.open(`https://wa.me/919073706968?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
    });
    showStep(0);
  }
})();