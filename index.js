document.addEventListener('DOMContentLoaded', () => {
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.getElementById('primary-nav');
  navToggle.addEventListener('click', () => {
    const open = navToggle.getAttribute('aria-expanded') !== 'true';
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    navLinks.classList.toggle('is-open', open);
  });
  navLinks.addEventListener('click', (e) => {
    if (e.target.closest('a')) {
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Open menu');
      navLinks.classList.remove('is-open');
    }
  });

  const filterButtons = document.querySelectorAll('.filter-btn');
  const stageBlocks = document.querySelectorAll('.stage-block');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const target = btn.getAttribute('data-filter');

      stageBlocks.forEach((block) => {
        if (target === 'all' || block.getAttribute('data-stage') === target) {
          block.classList.remove('hidden');
        } else {
          block.classList.add('hidden');
        }
      });
    });
  });

  const carousel = document.getElementById('acknowledgement-carousel');
  const slides = Array.from(document.querySelectorAll('.testimonial-slide'));
  const dots = Array.from(document.querySelectorAll('.carousel-dot'));
  const attributionEl = document.getElementById('carousel-attribution');

  const attributions = slides.map(
    (slide, idx) => slide.getAttribute('data-attribution') || (idx === 3 ? 'TVL-ICT (2025–2026) • Rizal, PH' : 'STEM (2024–2025) • Rizal, PH')
  );

  function buildShuffledOrder(length, avoidFirstIndex) {
    const order = Array.from({ length }, (_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    if (avoidFirstIndex !== undefined && order.length > 1 && order[0] === avoidFirstIndex) {
      [order[0], order[1]] = [order[1], order[0]];
    }
    return order;
  }

  let playOrder = buildShuffledOrder(slides.length);
  let pointer = 0;
  let timerId = null;

  function renderSlide(slideIndex, stepPosition) {
    slides.forEach((slide, idx) => {
      slide.classList.toggle('is-active', idx === slideIndex);
    });
    dots.forEach((dot, idx) => {
      const active = idx === stepPosition;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    attributionEl.textContent = attributions[slideIndex];
  }

  function nextSlide() {
    pointer++;
    if (pointer >= playOrder.length) {
      const lastShown = playOrder[playOrder.length - 1];
      playOrder = buildShuffledOrder(slides.length, lastShown);
      pointer = 0;
    }
    renderSlide(playOrder[pointer], pointer);
  }

  function startAutoplay() {
    stopAutoplay();
    timerId = setInterval(nextSlide, 5000);
  }

  function stopAutoplay() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  renderSlide(playOrder[pointer], pointer);
  startAutoplay();

  carousel.addEventListener('mouseenter', stopAutoplay);
  carousel.addEventListener('mouseleave', startAutoplay);
  carousel.addEventListener('focusin', stopAutoplay);
  carousel.addEventListener('focusout', startAutoplay);

  dots.forEach((dot, idx) => {
    dot.addEventListener('click', () => {
      pointer = idx;
      renderSlide(playOrder[pointer], pointer);
      startAutoplay();
    });
  });

  const faqItems = Array.from(document.querySelectorAll('#faq-accordion .faq-item'));
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    trigger.addEventListener('click', () => {
      const isAlreadyOpen = item.classList.contains('is-open');

      faqItems.forEach((other) => {
        other.classList.remove('is-open');
        other.querySelector('.faq-trigger').setAttribute('aria-expanded', 'false');
      });

      if (!isAlreadyOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  const calcState = {
    level: 'shs',
    type: 'offline_hw',
    hardware: 'breadboard',
    timeline: 'standard',
    deadline: ''
  };

  const hwGroup = document.getElementById('calc-hw-group');
  const timelineStepLabel = document.getElementById('calc-timeline-step-label');
  const rushBox = document.getElementById('calc-rush-box');
  const deadlineInput = document.getElementById('calc-deadline-date');
  const daysReadout = document.getElementById('calc-days-readout');

  const badgeEl = document.getElementById('calc-tier-badge');
  const titleEl = document.getElementById('calc-pkg-title');
  const priceEl = document.getElementById('calc-price-range');
  const bomNoteEl = document.getElementById('calc-bom-note');
  const turnaroundEl = document.getElementById('calc-turnaround');
  const rushStatusEl = document.getElementById('calc-rush-status');
  const milestonesEl = document.getElementById('calc-milestones');
  const deliverablesEl = document.getElementById('calc-deliverables');

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const minDate = new Date(today);
  minDate.setDate(minDate.getDate() + 1);
  const defaultRush = new Date(today);
  defaultRush.setDate(defaultRush.getDate() + 5);

  function toISODate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  deadlineInput.min = toISODate(minDate);
  deadlineInput.value = toISODate(defaultRush);
  calcState.deadline = deadlineInput.value;

  function formatPHP(amount) {
    return '₱' + Math.round(amount).toLocaleString('en-PH');
  }

  function getBaseConfig() {
    const isHardware = calcState.type === 'offline_hw' || calcState.type === 'iot';
    const isPerfboard = calcState.hardware === 'perfboard';

    if (calcState.level === 'shs') {
      if (calcState.type === 'offline_hw') {
        return isPerfboard
          ? {
              badge: 'Tier B1 • SHS Offline Hardware',
              title: 'Standalone Hardware Build (Enclosured Perfboard)',
              min: 3000,
              max: 5000,
              plusSign: false,
              hasBom: true,
              turnaround: '5 days minimum',
              deliverables: 'Soldered Device, Schematic & Mock Q&A'
            }
          : {
              badge: 'Tier A1 • SHS Offline Hardware',
              title: 'Standalone Hardware Build (Breadboard)',
              min: 1500,
              max: 2000,
              plusSign: false,
              hasBom: true,
              turnaround: '3 days minimum',
              deliverables: 'Prototype, Wiring Diagram & Mock Q&A'
            };
      }

      if (calcState.type === 'iot') {
        return isPerfboard
          ? {
              badge: 'Tier B2 • SHS Connected IoT',
              title: 'Connected IoT Build (Enclosured Perfboard + Cloud)',
              min: 5000,
              max: 8000,
              plusSign: false,
              hasBom: true,
              turnaround: '10 days minimum',
              deliverables: 'Enclosed IoT Device, Cloud Sync & Diagram'
            }
          : {
              badge: 'Tier A2 • SHS Connected IoT',
              title: 'Connected IoT Build (Breadboard + Cloud)',
              min: 3000,
              max: 5000,
              plusSign: false,
              hasBom: true,
              turnaround: '7 days minimum',
              deliverables: 'IoT Prototype, Cloud Telemetry & Diagram'
            };
      }

      if (calcState.type === 'offline_app') {
        return {
          badge: 'SHS Software • Offline Application',
          title: 'SHS Standalone Offline Application Build',
          min: 3500,
          max: 6500,
          plusSign: false,
          hasBom: false,
          turnaround: '5–10 days',
          deliverables: 'Source Code, Local DB, Walkthrough & Mock Q&A'
        };
      }

      return {
        badge: 'SHS Software • Web Application',
        title: 'SHS Full-Stack Web Application Build',
        min: 4500,
        max: 8500,
        plusSign: false,
        hasBom: false,
        turnaround: '7–14 days',
        deliverables: 'Web App, Database, Walkthrough & Mock Q&A'
      };
    }

    if (calcState.type === 'offline_hw') {
      return isPerfboard
        ? {
            badge: 'College Capstone • Offline Hardware',
            title: 'College Embedded Hardware System (Enclosured Perfboard)',
            min: 20000,
            max: 32000,
            plusSign: true,
            hasBom: true,
            turnaround: '3–5 weeks',
            deliverables: 'Enclosed Hardware, GitHub Repo & 1-Hr Walkthrough'
          }
        : {
            badge: 'College Capstone • Offline Hardware',
            title: 'College Embedded Hardware Prototype (Breadboard)',
            min: 16000,
            max: 25000,
            plusSign: false,
            hasBom: true,
            turnaround: '2–4 weeks',
            deliverables: 'Working Prototype, Schematics & 1-Hr Walkthrough'
          };
    }

    if (calcState.type === 'iot') {
      return isPerfboard
        ? {
            badge: 'College Capstone • Full IoT Ecosystem',
            title: 'College IoT System (Enclosured Perfboard + Web/Mobile)',
            min: 25000,
            max: 40000,
            plusSign: true,
            hasBom: true,
            turnaround: '4–6 weeks',
            deliverables: 'Enclosed IoT + Dashboard, Logs & 1-Hr Walkthrough'
          }
        : {
            badge: 'College Capstone • Connected IoT',
            title: 'College IoT Prototype (Breadboard + Web/Mobile)',
            min: 20000,
            max: 35000,
            plusSign: true,
            hasBom: true,
            turnaround: '3–5 weeks',
            deliverables: 'IoT Circuit + Dashboard, Repo & 1-Hr Walkthrough'
          };
    }

    if (calcState.type === 'offline_app') {
      return {
        badge: 'College Capstone • Offline Application',
        title: 'College Standalone Desktop / Offline System MVP',
        min: 20000,
        max: 35000,
        plusSign: true,
        hasBom: false,
        turnaround: '4–6 weeks',
        deliverables: 'Clean GitHub Repo, Testing Logs & 1-Hr Walkthrough'
      };
    }

    return {
      badge: 'College Capstone • Web Application',
      title: 'College Full-Stack Web Application / Capstone MVP',
      min: 20000,
      max: 40000,
      plusSign: true,
      hasBom: false,
      turnaround: '4–6 weeks',
      deliverables: 'Full-Stack Web MVP, Repo, Logs & 1-Hr Walkthrough'
    };
  }

  function updateCalculator() {
    const isHardware = calcState.type === 'offline_hw' || calcState.type === 'iot';

    if (isHardware) {
      hwGroup.classList.remove('is-hidden');
      timelineStepLabel.textContent = '04. Delivery Timeline';
    } else {
      hwGroup.classList.add('is-hidden');
      timelineStepLabel.textContent = '03. Delivery Timeline';
    }

    const config = getBaseConfig();
    let minPrice = config.min;
    let maxPrice = config.max;
    let rushLabel = 'Standard (0% Rush Fee)';
    let effectiveTurnaround = config.turnaround;

    if (calcState.timeline === 'rush') {
      rushBox.classList.remove('is-hidden');

      let diffDays = 5;
      let formattedDate = 'Custom Deadline';
      if (calcState.deadline) {
        const parts = calcState.deadline.split('-').map(Number);
        const targetDate = new Date(parts[0], parts[1] - 1, parts[2]);
        diffDays = Math.max(1, Math.round((targetDate - today) / (1000 * 60 * 60 * 24)));
        formattedDate = targetDate.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        });
      }

      const isSevereRush = calcState.level === 'college' ? diffDays <= 10 : diffDays <= 4;
      const rushRate = isSevereRush ? 0.35 : 0.25;
      const rushPercent = Math.round(rushRate * 100);

      minPrice = Math.round((minPrice * (1 + rushRate)) / 50) * 50;
      maxPrice = Math.round((maxPrice * (1 + rushRate)) / 50) * 50;

      daysReadout.textContent = `${diffDays} day${diffDays === 1 ? '' : 's'} from today • +${rushPercent}% expedited priority applied`;
      rushLabel = `Rush (+${rushPercent}% • Target: ${formattedDate})`;
      effectiveTurnaround = `Expedited (${diffDays} day${diffDays === 1 ? '' : 's'} target)`;
    } else {
      rushBox.classList.add('is-hidden');
    }

    badgeEl.textContent = config.badge;
    titleEl.textContent = config.title;
    priceEl.textContent = `${formatPHP(minPrice)} – ${formatPHP(maxPrice)}${config.plusSign ? '+' : ''}`;
    bomNoteEl.textContent = config.hasBom
      ? '+ Bill of Materials (BOM) at actual official receipt cost'
      : 'Software-only build (no physical hardware BOM required)';

    turnaroundEl.textContent = effectiveTurnaround;
    rushStatusEl.textContent = rushLabel;
    milestonesEl.textContent = '40% Kickoff / 30% Alpha / 30% Final';
    deliverablesEl.textContent = config.deliverables;
  }

  document.querySelectorAll('.calc-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      const group = pill.getAttribute('data-calc-group');
      const value = pill.getAttribute('data-value');
      calcState[group] = value;

      document.querySelectorAll(`.calc-pill[data-calc-group="${group}"]`).forEach((btn) => {
        const active = btn === pill;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      updateCalculator();
    });
  });

  deadlineInput.addEventListener('change', (e) => {
    calcState.deadline = e.target.value;
    updateCalculator();
  });

  updateCalculator();
});
