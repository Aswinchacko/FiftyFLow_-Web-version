(function () {
  'use strict';

  // ========== Scroll-triggered animations ==========
  const animated = document.querySelectorAll('[data-animate="fade-up"]');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = parseInt(entry.target.dataset.delay || 0, 10);
          setTimeout(() => entry.target.classList.add('visible'), delay);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );
  animated.forEach((el) => observer.observe(el));

  // ========== Header scroll ==========
  const header = document.querySelector('.header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 50);
    };
    window.addEventListener('scroll', onScroll);
    onScroll();
  }

  // ========== FAQ accordion ==========
  document.querySelectorAll('[data-faq-trigger]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', !expanded);
      const item = btn.closest('.faq-item');
      const dd = item.querySelector('dd');
      dd.classList.toggle('expanded', !expanded);
      dd.setAttribute('aria-hidden', expanded);
      item.classList.toggle('is-open', !expanded);
    });
  });

  // ========== Mobile nav toggle ==========
  const navToggle = document.querySelector('.nav-toggle');
  const navMenu = document.querySelector('.nav-menu');
  if (navToggle && navMenu) {
    const close = () => {
      navToggle.classList.remove('open');
      navMenu.classList.remove('open');
    };
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('open');
      navMenu.classList.toggle('open');
    });
    navMenu.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));
  }
})();
