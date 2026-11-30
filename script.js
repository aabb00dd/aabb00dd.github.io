const toggle = document.querySelector('.nav-toggle');
const links = document.querySelector('#primary-links');
const year = document.querySelector('#year');

year.textContent = new Date().getFullYear();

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
    const destination = document.getElementById(link.hash.slice(1));
    if (destination) {
      destination.setAttribute('tabindex', '-1');
      destination.focus({ preventScroll: true });
    }
  }
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && links.classList.contains('open')) {
    setMenuOpen(false);
    toggle.focus();
  }
});

document.documentElement.classList.add('js');
