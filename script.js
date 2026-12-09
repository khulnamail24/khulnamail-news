(() => {
  'use strict';

  const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

  /**
   * Convert ASCII digits in a string to Bengali numerals.
   * @param {string|number} value
   * @returns {string}
   */
  function toBengaliDigits(value) {
    return String(value).replace(/\d/g, (digit) => BN_DIGITS[Number(digit)]);
  }

  /**
   * Populate the masthead date and footer copyright year in Bengali.
   */
  function populateBengaliDateTime() {
    const now = new Date();
    const dateEl = document.getElementById('bn-date');
    const yearEl = document.getElementById('bn-year');

    if (dateEl) {
      dateEl.setAttribute('datetime', now.toISOString().split('T')[0]);
      try {
        const formatted = new Intl.DateTimeFormat('bn-BD', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }).format(now);
        dateEl.textContent = toBengaliDigits(formatted);
      } catch {
        dateEl.textContent = toBengaliDigits(now.toLocaleDateString());
      }
    }

    if (yearEl) {
      yearEl.textContent = toBengaliDigits(now.getFullYear());
    }
  }

  /**
   * Add subtle pointer parallax tilt on the logo stage for fine-pointer desktops.
   */
  function initLogoParallax() {
    const logoStage = document.getElementById('logo-stage');
    if (!logoStage) return;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!finePointer.matches || reducedMotion.matches) return;

    const maxTiltDeg = 4;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;

    function animate() {
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;

      logoStage.style.transform = `rotateX(${currentX.toFixed(2)}deg) rotateY(${currentY.toFixed(2)}deg)`;

      if (Math.abs(targetX - currentX) > 0.02 || Math.abs(targetY - currentY) > 0.02) {
        rafId = window.requestAnimationFrame(animate);
      } else {
        rafId = null;
        if (targetX === 0 && targetY === 0) {
          logoStage.style.transform = 'rotateX(0deg) rotateY(0deg)';
        }
      }
    }

    function scheduleFrame() {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(animate);
      }
    }

    window.addEventListener('pointermove', (event) => {
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      const normX = (event.clientX / vw - 0.5) * 2;
      const normY = (event.clientY / vh - 0.5) * 2;

      targetX = Math.max(-maxTiltDeg, Math.min(maxTiltDeg, -normY * maxTiltDeg));
      targetY = Math.max(-maxTiltDeg, Math.min(maxTiltDeg, normX * maxTiltDeg));
      scheduleFrame();
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      targetX = 0;
      targetY = 0;
      scheduleFrame();
    });
  }

  populateBengaliDateTime();
  initLogoParallax();
})();
