/* ============================================================
   Stack & Sons Burgers — main.js
   Handles: sticky nav scroll behavior, mobile menu toggle,
   and smooth scroll for anchor links.
   ============================================================ */

(function () {
  'use strict';

  /* ----------------------------------------------------------
     Cached DOM references
     ---------------------------------------------------------- */
  const navbar    = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.getElementById('navLinks');
  const menuIcon  = document.getElementById('menuIcon');

  /* ----------------------------------------------------------
     1. Sticky Nav — change appearance on scroll
        Adds the `.scrolled` class when the user scrolls
        past 60px, triggering the CSS transition to a solid
        dark background.
     ---------------------------------------------------------- */
  const SCROLL_THRESHOLD = 60;

  function handleNavScroll() {
    if (window.scrollY > SCROLL_THRESHOLD) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  // Run once on load in case the page is already scrolled
  handleNavScroll();

  // Listen for scroll events (passive for performance)
  window.addEventListener('scroll', handleNavScroll, { passive: true });


  /* ----------------------------------------------------------
     2. Mobile Menu Toggle
        Toggles the `.open` class on the nav links list,
        swaps the icon between ph-list and ph-x, and
        updates aria-expanded for accessibility.
     ---------------------------------------------------------- */
  function openMenu() {
    navLinks.classList.add('open');
    navToggle.setAttribute('aria-expanded', 'true');
    menuIcon.classList.replace('ph-list', 'ph-x');
    document.body.style.overflow = 'hidden'; // prevent background scroll
  }

  function closeMenu() {
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    menuIcon.classList.replace('ph-x', 'ph-list');
    document.body.style.overflow = '';
  }

  navToggle.addEventListener('click', function () {
    const isOpen = navLinks.classList.contains('open');
    isOpen ? closeMenu() : openMenu();
  });

  // Close the menu if the user clicks outside of it
  document.addEventListener('click', function (e) {
    const isInsideNav = navbar.contains(e.target);
    if (!isInsideNav && navLinks.classList.contains('open')) {
      closeMenu();
    }
  });

  // Close menu on Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      closeMenu();
    }
  });


  /* ----------------------------------------------------------
     3. Smooth Scroll for Anchor Nav Links
        Intercepts clicks on any <a> tag that points to an
        on-page anchor, closes the mobile menu if open, and
        scrolls smoothly — accounting for the sticky nav height.
     ---------------------------------------------------------- */
  const NAV_OFFSET = 72; // matches --nav-height in CSS

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');

      // Ignore bare "#" links (no target)
      if (targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();

      // Close mobile menu first
      if (navLinks.classList.contains('open')) {
        closeMenu();
      }

      // Calculate scroll position with nav offset
      const top = targetEl.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;

      window.scrollTo({
        top: top,
        behavior: 'smooth',
      });

      // Move focus to the section for accessibility
      targetEl.setAttribute('tabindex', '-1');
      targetEl.focus({ preventScroll: true });
    });
  });


  /* ----------------------------------------------------------
     4. Gallery — subtle entrance animation on scroll
        Uses IntersectionObserver to fade/slide in gallery
        items as they enter the viewport.
     ---------------------------------------------------------- */
  const galleryItems = document.querySelectorAll('.gallery-item');

  if (galleryItems.length > 0 && 'IntersectionObserver' in window) {
    // Set initial hidden state via inline style
    galleryItems.forEach(function (item) {
      item.style.opacity = '0';
      item.style.transform = 'translateY(24px)';
      item.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    });

    const galleryObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            // Stagger each card by its index
            const index = Array.from(galleryItems).indexOf(entry.target);
            setTimeout(function () {
              entry.target.style.opacity = '1';
              entry.target.style.transform = 'translateY(0)';
            }, index * 80);

            galleryObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    galleryItems.forEach(function (item) {
      galleryObserver.observe(item);
    });
  }


  /* ----------------------------------------------------------
     5. Menu Card — entrance animation on scroll
        Same IntersectionObserver pattern for menu cards,
        so the menu section feels lively as you scroll into it.
     ---------------------------------------------------------- */
  const menuCards = document.querySelectorAll('.menu-card');

  if (menuCards.length > 0 && 'IntersectionObserver' in window) {
    menuCards.forEach(function (card) {
      card.style.opacity = '0';
      card.style.transform = 'translateY(20px)';
      card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
    });

    const cardObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const index = Array.from(menuCards).indexOf(entry.target);
            setTimeout(function () {
              entry.target.style.opacity = '1';
              entry.target.style.transform = 'translateY(0)';
            }, index * 60);

            cardObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    menuCards.forEach(function (card) {
      cardObserver.observe(card);
    });
  }


  /* ----------------------------------------------------------
     6. Story Stat — count-up animation for the "37" number
        Uses IntersectionObserver (threshold 0.1) to trigger
        a 0→37 count-up over 2s with easeOutQuart easing.
        Resets and replays every time the element re-enters
        the viewport.
     ---------------------------------------------------------- */
  const statNumbers = document.querySelectorAll('.story__stat-number');
  let countTarget = null;

  statNumbers.forEach(function (el) {
    if (el.textContent.trim() === '37') {
      countTarget = el;
    }
  });

  if (countTarget && 'IntersectionObserver' in window) {
    let rafId = null;

    function easeOutQuart(t) {
      return 1 - Math.pow(1 - t, 4);
    }

    function runCountUp() {
      // Cancel any in-progress animation before starting fresh
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }

      const duration = 2000;
      const target   = 37;
      const start    = performance.now();

      function tick(now) {
        const elapsed  = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased    = easeOutQuart(progress);
        countTarget.textContent = Math.round(eased * target);

        if (progress < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          rafId = null;
        }
      }

      rafId = requestAnimationFrame(tick);
    }

    const statObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            // Element entered viewport — reset and play from 0
            countTarget.textContent = '0';
            runCountUp();
          } else {
            // Element left viewport — cancel animation and reset
            if (rafId !== null) {
              cancelAnimationFrame(rafId);
              rafId = null;
            }
            countTarget.textContent = '0';
          }
        });
      },
      { threshold: 0.1 }
    );

    statObserver.observe(countTarget);
  }


})();
