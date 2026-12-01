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

if (location.pathname === '/') {
  const sectionLinks = [...links.querySelectorAll('a')].map(link => ({
    link,
    section: link.hash ? document.getElementById(link.hash.slice(1)) : null,
  }));
  let currentLink = links.querySelector('[aria-current]');

  function updateCurrentSection() {
    const scrollOffset = document.querySelector('.site-header').offsetHeight + 32;
    const visible = sectionLinks.findLast(({ section }) =>
      section && section.getBoundingClientRect().top <= scrollOffset);
    const atBottom = Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight;
    const next = atBottom ? sectionLinks.at(-1) : visible ?? sectionLinks[0];
    if (next.link === currentLink) return;
    currentLink?.removeAttribute('aria-current');
    next.link.setAttribute('aria-current', next.section ? 'location' : 'page');
    currentLink = next.link;
  }

  window.addEventListener('scroll', updateCurrentSection, { passive: true });
  window.addEventListener('hashchange', updateCurrentSection);
  window.addEventListener('resize', updateCurrentSection);
  updateCurrentSection();
}
