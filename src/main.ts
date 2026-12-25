/*
 * Muse & Hue — TypeScript interactions
 * Converted from the existing main.js while preserving its behaviour.
 */

(() => {
  const $ = <T extends Element = HTMLElement>(
    selector: string,
    root: ParentNode = document
  ): T | null => root.querySelector<T>(selector);

  const $$ = <T extends Element = HTMLElement>(
    selector: string,
    root: ParentNode = document
  ): T[] => Array.from(root.querySelectorAll<T>(selector));

  // Sticky navigation, mobile drawer and reading progress.
  const header = $('.site-header');
  const menu = $('.nav-links');
  const toggle = $('.menu-toggle');
  const progress = $('.scroll-progress') as HTMLElement | null;

  const updateScroll = (): void => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    header?.classList.toggle('scrolled', window.scrollY > 16);

    if (progress) {
      const percentage = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
      progress.style.width = `${percentage}%`;
    }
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

    $$('.nav-links a').forEach((link) =>
      link.addEventListener('click', () => {
        menu.classList.remove('open');
        document.body.classList.remove('menu-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = '☰';
      })
    );
  }

  // Scroll-in reveals; content remains visible when reduced motion is preferred.
  const revealItems = $$('.reveal');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.12, rootMargin: '0px 0px -35px 0px' }
    );

    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  // Current year.
  $$<HTMLElement>('[data-year]').forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });

  // Interactive homepage hero: category selector updates the service spotlight.
  const hero = $('.home-hero') as HTMLElement | null;

  if (hero) {
    const tabs = $$<HTMLButtonElement>('[data-hero-category]', hero);
    const spotlight = $('#heroSpotlight', hero) as HTMLElement | null;
    const image = $('#heroCategoryImage', hero) as HTMLImageElement | null;
    const kicker = $('#heroCategoryKicker', hero);
    const title = $('#heroCategoryTitle', hero);
    const description = $('#heroCategoryDescription', hero);
    const link = $('#heroCategoryLink', hero) as HTMLAnchorElement | null;

    type HeroCategory = {
      kicker: string;
      title: string;
      description: string;
      image: string;
      alt: string;
      href: string;
      linkText: string;
    };

    const heroCategories: Record<string, HeroCategory> = {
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

    const activateHeroCategory = (key: string | undefined, focusTab = false): void => {
      if (!key) return;
      const item = heroCategories[key];
      if (!item || !spotlight || !image || !kicker || !title || !description || !link) return;

      tabs.forEach((tab) => {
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
      }, prefersReducedMotion ? 0 : 140);
    };

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => activateHeroCategory(tab.dataset.heroCategory));
      tab.addEventListener('keydown', (event: KeyboardEvent) => {
        if (!['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(event.key)) return;
        event.preventDefault();

        const currentIndex = tabs.indexOf(tab);
        const delta = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : -1;
        const next = tabs[(currentIndex + delta + tabs.length) % tabs.length];
        if (next) activateHeroCategory(next.dataset.heroCategory, true);
      });
    });

    // Subtle pointer parallax on desktop only; no effect on touch or reduced-motion devices.
    const canParallax =
      window.matchMedia('(hover: hover) and (pointer: fine)').matches && !prefersReducedMotion;

    if (canParallax) {
      let frame = 0;

      hero.addEventListener(
        'pointermove',
        (event: PointerEvent) => {
          if (frame) cancelAnimationFrame(frame);

          frame = requestAnimationFrame(() => {
            const bounds = hero.getBoundingClientRect();
            if (!bounds.width || !bounds.height) return;

            const x = (event.clientX - bounds.left) / bounds.width - 0.5;
            const y = (event.clientY - bounds.top) / bounds.height - 0.5;
            hero.style.setProperty('--hero-shift-x', `${(x * -10).toFixed(2)}px`);
            hero.style.setProperty('--hero-shift-y', `${(y * -7).toFixed(2)}px`);
            hero.style.setProperty('--hero-glow-x', `${(50 + (x + 0.5) * 50).toFixed(1)}%`);
            hero.style.setProperty('--hero-glow-y', `${(35 + (y + 0.5) * 35).toFixed(1)}%`);
          });
        },
        { passive: true }
      );

      hero.addEventListener('pointerleave', () => {
        if (frame) cancelAnimationFrame(frame);
        hero.style.setProperty('--hero-shift-x', '0px');
        hero.style.setProperty('--hero-shift-y', '0px');
        hero.style.setProperty('--hero-glow-x', '78%');
        hero.style.setProperty('--hero-glow-y', '42%');
      });
    }

    // Ensure the default tab has a matching visual state when the page loads.
    const initialTab = tabs.find((tab) => tab.getAttribute('aria-pressed') === 'true') || tabs[0];
    if (initialTab) activateHeroCategory(initialTab.dataset.heroCategory);
  }

  // Category chips filter service cards on the services page.
  const filterButtons = $$<HTMLButtonElement>('.filter-btn[data-filter]');
  const serviceCards = $$<HTMLElement>('.service-card[data-category]');

  filterButtons.forEach((button) =>
    button.addEventListener('click', () => {
      filterButtons.forEach((btn) => {
        const active = btn === button;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      const filter = button.dataset.filter;
      serviceCards.forEach((card) => {
        const categories = (card.dataset.category || '').split(' ');
        const show = filter === 'all' || (filter ? categories.includes(filter) : false);
        card.hidden = !show;
      });
    })
  );

  // Pricing category menu: scroll to each table and highlight the selected category.
  const categoryLinks = $$<HTMLButtonElement>('.price-category[data-target]');

  categoryLinks.forEach((button) =>
    button.addEventListener('click', () => {
      const targetId = button.dataset.target;
      if (!targetId) return;

      const target = document.getElementById(targetId);
      if (!target) return;

      categoryLinks.forEach((item) => item.classList.toggle('active', item === button));
      (target as HTMLElement).hidden = false;
      target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    })
  );

  // Search filters the salon price list without changing or hiding service category context.
  const priceSearch = $('#priceSearch') as HTMLInputElement | null;

  if (priceSearch) {
    priceSearch.addEventListener('input', () => {
      const query = priceSearch.value.trim().toLocaleLowerCase();
      let totalVisible = 0;

      $$('.price-panel').forEach((panel) => {
        let visibleRows = 0;

        $$<HTMLTableRowElement>('tbody tr', panel).forEach((row) => {
          const match = !query || (row.textContent || '').toLocaleLowerCase().includes(query);
          row.hidden = !match;
          if (match) visibleRows++;
        });

        (panel as HTMLElement).hidden = visibleRows === 0;
        totalVisible += visibleRows;
      });

      const noResults = $('#priceNoResults') as HTMLElement | null;
      if (noResults) noResults.hidden = totalVisible !== 0;
    });
  }

  // Lookbook lightbox.
  const lightbox = $('.lightbox') as HTMLElement | null;

  if (lightbox) {
    const image = $('img', lightbox) as HTMLImageElement | null;
    const close = $('.lightbox-close', lightbox);

    const closeLightbox = (): void => {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
    };

    $$('.gallery-item').forEach((item) =>
      item.addEventListener('click', (event: MouseEvent) => {
        event.preventDefault();
        const source = $('img', item) as HTMLImageElement | null;
        if (!source || !image) return;

        image.src = source.src;
        image.alt = source.alt;
        lightbox.classList.add('open');
        document.body.style.overflow = 'hidden';
      })
    );

    close?.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (event: MouseEvent) => {
      if (event.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeLightbox();
    });
  }

  // Contact form opens a pre-filled WhatsApp message. No details are sent to a server.
  const contactForm = $('#contactForm') as HTMLFormElement | null;

  contactForm?.addEventListener('submit', (event: SubmitEvent) => {
    event.preventDefault();
    const data = new FormData(contactForm);
    const message = `Hello Muse & Hue,\n\nName: ${data.get('name')}\nPhone: ${data.get('phone')}\nEmail: ${data.get('email') || 'Not provided'}\nMessage: ${data.get('message')}`;
    window.open(`https://wa.me/919073706968?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
  });

  // Booking wizard with service, stylist, date/time and contact details.
  const bookingForm = $('#bookingForm') as HTMLFormElement | null;

  if (bookingForm) {
    const steps = $$('.booking-step', bookingForm) as HTMLElement[];
    const indicators = $$('.step', bookingForm);
    const alertBox = $('.form-alert', bookingForm) as HTMLElement | null;
    let current = 0;
    let chosenService = new URLSearchParams(window.location.search).get('service') || '';

    const showStep = (index: number): void => {
      current = Math.max(0, Math.min(index, steps.length - 1));
      steps.forEach((step, i) => {
        step.hidden = i !== current;
      });
      indicators.forEach((step, i) => {
        step.classList.toggle('active', i === current);
        step.classList.toggle('done', i < current);
      });
      alertBox?.classList.remove('show');
    };

    $$('.choice[data-service]', bookingForm).forEach((choice) => {
      const service = (choice as HTMLElement).dataset.service || '';
      if (chosenService && chosenService.toLowerCase() === service.toLowerCase()) {
        choice.classList.add('selected');
      }

      choice.addEventListener('click', () => {
        $$('.choice[data-service]', bookingForm).forEach((item) => item.classList.remove('selected'));
        choice.classList.add('selected');
        chosenService = (choice as HTMLElement).dataset.service || '';
      });
    });

    const showAlert = (message: string): void => {
      if (alertBox) {
        alertBox.textContent = message;
        alertBox.classList.add('show');
      }
    };

    $$('.booking-next', bookingForm).forEach((button) =>
      button.addEventListener('click', () => {
        if (current === 0 && !chosenService) {
          showAlert('Please select a service category to continue.');
          return;
        }

        if (current === 1) {
          const date = ($('[name="date"]', bookingForm) as HTMLInputElement | null)?.value;
          const time = ($('[name="time"]', bookingForm) as HTMLInputElement | null)?.value;
          if (!date || !time) {
            showAlert('Please choose your preferred date and time.');
            return;
          }
        }

        showStep(current + 1);
      })
    );

    $$('.booking-back', bookingForm).forEach((button) =>
      button.addEventListener('click', () => showStep(current - 1))
    );

    bookingForm.addEventListener('submit', (event: SubmitEvent) => {
      event.preventDefault();
      const data = new FormData(bookingForm);

      if (!data.get('name') || !data.get('phone')) {
        showAlert('Please enter your name and mobile number.');
        return;
      }

      const message = `Hello Muse & Hue, I would like to request an appointment.\n\nService: ${chosenService}\nStylist: ${data.get('stylist') || 'Any available'}\nPreferred date: ${data.get('date')}\nPreferred time: ${data.get('time')}\nName: ${data.get('name')}\nMobile: ${data.get('phone')}\nEmail: ${data.get('email') || 'Not provided'}\nNotes: ${data.get('notes') || 'None'}\n\nPlease confirm availability.`;
      window.open(`https://wa.me/919073706968?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
    });

    showStep(0);
  }
})();
