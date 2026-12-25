if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach(({target}, index) => {
      target.style.animationDelay = Math.min(index, 2) * 90 + 'ms';
      target.classList.replace('pending', 'show');
      observer.unobserve(target);
    });
  });
  document.querySelectorAll('.reveal').forEach(item => {
    item.classList.add('pending');
    observer.observe(item);
  });
}

const form = document.querySelector('#contactForm');
if (form) {
  const button = form.querySelector('button');
  const status = form.querySelector('[role=status]');
  button.disabled = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    button.disabled = true;
    status.textContent = 'Sending…';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      // The original Apps Script endpoint returns an opaque response.
      await fetch('https://script.google.com/macros/s/AKfycbxjuCsBEIikFwye79J6Yfaf6uO9v09W6JL5SYa99uGbMvjlrnK_yLs2DzSXQGu_pjuDBQ/exec', {
        method: 'POST', mode: 'no-cors', signal: controller.signal,
        body: new URLSearchParams(new FormData(form))
      });
      location.href = 'success.html';
    } catch {
      status.textContent = 'Could not confirm submission. Try again or use the email link below.';
    } finally {
      clearTimeout(timer);
      button.disabled = false;
    }
  });
  window.addEventListener('pageshow', () => { status.textContent = ''; });
}

// Keep a preview open while the pointer moves into the card.
const profiles = [...document.querySelectorAll('.profile')];
let closeTimer;
function previewProfile(active) {
  clearTimeout(closeTimer);
  for (const item of profiles) item.open = item === active;
}
for (const item of profiles) {
  const trigger = item.querySelector('summary');
  trigger.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') previewProfile(item);
  });
  trigger.addEventListener('focus', () => {
    if (trigger.matches(':focus-visible')) previewProfile(item);
  });
  trigger.addEventListener('click', event => {
    event.preventDefault();
    previewProfile(item.open ? null : item);
  });
  item.addEventListener('pointerenter', () => clearTimeout(closeTimer));
  item.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse' && item.open && !item.matches(':focus-within')) {
      closeTimer = setTimeout(() => previewProfile(null), 220);
    }
  });
  item.addEventListener('focusout', event => {
    if (!item.contains(event.relatedTarget) && item.open) previewProfile(null);
  });
}
if (profiles.length) {
  document.addEventListener('pointerdown', event => {
    if (!event.target.closest('.profile')) previewProfile(null);
  });
  document.addEventListener('keydown', event => {
    const current = profiles.find(item => item.open);
    if (event.key === 'Escape' && current) {
      if (current.matches(':focus-within')) current.querySelector('summary').focus();
      previewProfile(null);
    }
  });
}
