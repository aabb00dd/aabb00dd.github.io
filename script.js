const toggle = document.querySelector('.nav-toggle');
const links = document.querySelector('#primary-links');

function setMenuOpen(open) {
  links.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
}

toggle.addEventListener('click', () => {
  setMenuOpen(toggle.getAttribute('aria-expanded') !== 'true');
});

links.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (link && links.classList.contains('open')) {
    setMenuOpen(false);
    const target = new URL(link.href, location.href);
    if (target.pathname === location.pathname && target.hash) {
      const destination = document.getElementById(target.hash.slice(1));
      if (destination) {
        destination.setAttribute('tabindex', '-1');
        destination.focus({ preventScroll: true });
        return;
      }
    }
    toggle.focus();
  }
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && links.classList.contains('open')) {
    setMenuOpen(false);
    toggle.focus();
  }
});

document.documentElement.classList.add('js');
