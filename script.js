// CKT Enterprises — navigation, accessible reveal effects and WhatsApp enquiries
(() => {
  // Only enable hidden-before-reveal animations after this script has loaded.
  document.documentElement.classList.add('js-ready');
  const menuButton = document.getElementById('menuBtn');
  const nav = document.getElementById('navLinks');

  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(isOpen));
      menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
      menuButton.innerHTML = isOpen ? '<span></span><span></span><span></span>' : '<span></span><span></span><span></span>';
      menuButton.classList.toggle('is-open', isOpen);
    });

    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-label', 'Open navigation');
        menuButton.classList.remove('is-open');
      });
    });

    document.addEventListener('click', event => {
      if (!nav.contains(event.target) && !menuButton.contains(event.target)) {
        nav.classList.remove('open');
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.classList.remove('is-open');
      }
    });
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Reveal sections as they enter the viewport; content remains visible without this API.
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('is-visible'));
  }

  const form = document.getElementById('enquiryForm');
  const status = document.getElementById('formStatus');
  if (form) {
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const data = new FormData(form);
      const clean = key => String(data.get(key) || '').trim();
      const message = [
        'Hello CKT Enterprises, I would like to enquire about solar solutions.',
        '',
        'Name: ' + clean('name'),
        'Mobile: ' + clean('phone'),
        'City/District: ' + clean('city'),
        'Property type: ' + clean('property'),
        'Interested service: ' + clean('service'),
        'Requirement: ' + (clean('message') || 'Not specified'),
        '',
        'Please contact me.'
      ].join('\n');

      const whatsappUrl = 'https://wa.me/919555866196?text=' + encodeURIComponent(message);
      if (status) status.textContent = 'Opening WhatsApp. Please review your details and press Send.';
      const opened = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      if (!opened) window.location.href = whatsappUrl;
    });
  }
})();