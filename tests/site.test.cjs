const assert = require('node:assert/strict');
const { existsSync, readFileSync } = require('node:fs');
const { join, resolve } = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const root = resolve(__dirname, '..');
const host = 'https://aabb00dd.github.io';
const read = file => readFileSync(join(root, file), 'utf8');
const routeFile = path => path.endsWith('/') ? `${path.slice(1)}index.html` : path.slice(1);

test('all generated pages resolve local assets, routes and anchor targets', async () => {
  const { projects } = await import('../site/content.mjs');
  const pages = ['/', ...projects.map(project => `/projects/${project.slug}/`)];
  const html = new Map(pages.map(page => [page, read(routeFile(page))]));

  for (const [page, contents] of html) {
    const ids = [...contents.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    assert.equal(new Set(ids).size, ids.length, `duplicate ID on ${page}`);
    assert.equal([...contents.matchAll(/<h1(?:\s|>)/g)].length, 1, page);
    assert.ok(contents.includes(`<link rel="canonical" href="${host}${page}">`));

    for (const [, reference] of contents.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const url = new URL(reference, host + page);
      if (url.origin !== host) continue;
      assert.ok(existsSync(join(root, routeFile(url.pathname))), reference);
      if (url.hash) {
        const target = html.get(url.pathname) ?? read(routeFile(url.pathname));
        assert.ok(target.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), reference);
      }
    }
    for (const [link] of contents.matchAll(/<a\b[^>]*\btarget="_blank"[^>]*>/g)) {
      assert.match(link, /\brel="[^"]*\bnoopener\b[^"]*"/);
    }
    assert.match(contents, /aria-expanded="false" aria-controls="primary-links"/);
    assert.ok(ids.includes('primary-links'));
    assert.doesNotMatch(contents, /Download CV|href="\/cv\/|href="[^"]+cv\.pdf/i);
  }
});

test('each case study is published and indexed with its documented evidence', async () => {
  const { projects } = await import('../site/content.mjs');
  const home = read('index.html');
  const sitemap = read('sitemap.xml');

  for (const project of projects) {
    const route = `/projects/${project.slug}/`;
    const html = read(routeFile(route));
    assert.ok(home.includes(`href="${route}"`), route);
    assert.ok(sitemap.includes(`<loc>${host}${route}</loc>`), route);
    for (const [id, heading] of [
      ['problem', 'The problem'], ['approach', 'Technical approach'], ['contribution', 'My contribution'],
      ['results', 'Results and evaluation'], ['limits', 'Limitations'],
    ]) {
      assert.ok(html.includes(`<h2 id="${id}-heading">${heading}</h2>`), route);
      assert.ok(html.includes(`href="#${id}"`), route);
    }
    assert.match(html, /aria-label="Breadcrumb"/);
    assert.match(html, /href="\/#projects" aria-current="location"/);
    assert.ok(project.preview || project.diagram.length > 1, route);
  }
  assert.ok(!sitemap.includes('/cv/'));
  assert.ok(read('robots.txt').includes(`Sitemap: ${host}/sitemap.xml`));
  assert.ok(existsSync(join(root, 'assets/social.jpg')));
});

test('project categories, case-study links, and historical evidence are consistent', async () => {
  const { projects } = await import('../site/content.mjs');
  const home = read('index.html');
  const coursework = home.split('aria-labelledby="coursework-heading">')[1].split('</section>')[0];
  const research = home.split('aria-labelledby="industry-work-heading">')[1].split('</section>')[0];
  assert.equal(new Set(projects.map(project => project.slug)).size, projects.length);

  const facialRoute = '/projects/facial-robustness/';
  assert.ok(coursework.includes(`href="${facialRoute}"`));
  assert.ok(!research.includes(`href="${facialRoute}"`));
  const facial = read(routeFile(facialRoute));
  assert.match(facial, /<title>Adversarial Vulnerabilities in Facial Recognition Systems<\/title>/);
  assert.ok(facial.includes('href="https://github.com/aabb00dd/Adversarial-Vulnerabilities-in-Facial-Recognition-Systems"'));

  const internship = '/projects/nkt-machine-learning-internship/';
  const sonar = '/projects/sonar-denoising/';
  for (const route of ['/projects/nkt-computer-vision/', sonar]) {
    assert.ok(research.includes(`href="${route}"`), route);
    assert.ok(!coursework.includes(`href="${route}"`), route);
  }
  const cardRoutes = [...home.matchAll(/<div class="card-links">\s*<a class="text-link" href="([^"]+)"/g)]
    .map(match => match[1]);
  assert.equal(cardRoutes.length, projects.length);
  assert.equal(new Set(cardRoutes).size, projects.length);
  const privateSonarLink = /href="https:\/\/(?:github\.com|raw\.githubusercontent\.com)\/aabb00dd\/Sonar-Denoising\b/i;
  assert.doesNotMatch(home, privateSonarLink);
  assert.ok(!home.includes(`href="${internship}"`));
  assert.ok(!read('sitemap.xml').includes(internship));
  const experience = home.split('id="experience">')[1].split('</section>')[0];
  assert.ok(experience.includes(`class="text-link" href="${sonar}" aria-label="View case study for Machine Learning Intern at NKT">View case study`));
  assert.ok(experience.includes('class="text-link" href="/projects/industrial-software/" aria-label="View case study for Advanced Software Project in Teams at Malvacom &amp; MCT Brattberg">View case study'));

  const sonarPage = read(routeFile(sonar));
  assert.doesNotMatch(sonarPage, privateSonarLink);
  assert.ok(sonarPage.includes('src="/assets/sonar-training-loss.webp"'));
  assert.ok(sonarPage.includes('Completed NKT internship project · Jan – Jun 2026'));
  assert.ok(sonarPage.includes('approximately 36%'));
  assert.ok(sonarPage.includes('0.0886525') && sonarPage.includes('0.0090045'));

  const legacyPage = read(routeFile(internship));
  assert.ok(legacyPage.includes(`http-equiv="refresh" content="0; url=${sonar}"`));
  assert.ok(legacyPage.includes(`rel="canonical" href="${host}${sonar}"`));
  assert.ok(legacyPage.includes(`href="${sonar}">Open the case study`));
  assert.doesNotMatch(legacyPage, /study-section|internship evaluation/);
});

test('hero links lead to project evidence and contact without serving a resume', () => {
  const home = read('index.html');
  assert.match(home, /href="#projects">View projects/);
  assert.match(home, /href="https:\/\/github\.com\/aabb00dd">GitHub/);
  assert.match(home, /href="https:\/\/www\.linkedin\.com\/in\/abdalrahman-mohammed-987268238\/">LinkedIn/);
  assert.match(home, /href="\/#contact">Contact/);
  assert.match(home, /<figure class="hero-portrait">\s*<img src="\/assets\/portrait\.webp"/);
  assert.doesNotMatch(read('style.css'), /\.portrait-frame/);
  assert.ok(!existsSync(join(root, 'cv/index.html')));
  assert.ok(!existsSync(join(root, 'assets/abdalrahman-mohammed-cv.pdf')));
});

test('mobile menu state and focus stay synchronized', () => {
  const events = {};
  const register = (key, handler) => { events[key] = handler; };
  const rootClasses = new Set();
  const doc = {
    documentElement: { classList: rootClasses, scrollHeight: 1500 },
    addEventListener: register,
  };
  const attributes = new Map([['aria-expanded', 'false']]);
  const classes = new Set();
  const location = new URL(host);
  const view = { innerHeight: 620, scrollY: 0, addEventListener: register };
  const navLink = (hash, initial) => {
    const attributes = new Map(initial ? [['aria-current', initial]] : []);
    return {
      hash,
      getAttribute: name => attributes.get(name),
      setAttribute: (name, value) => attributes.set(name, value),
      removeAttribute: name => attributes.delete(name),
    };
  };
  const homeLink = navLink('', 'page');
  const aboutLink = navLink('#about');
  let sectionTop = 850;
  let focus = '';
  const destination = {
    getBoundingClientRect: () => ({ top: sectionTop }),
    setAttribute: (name, value) => assert.deepEqual([name, value], ['tabindex', '-1']),
    focus: () => { focus = 'destination'; },
  };
  const toggle = {
    getAttribute: name => attributes.get(name),
    setAttribute: (name, value) => attributes.set(name, value),
    addEventListener: (_, handler) => register('toggle', handler),
    focus: () => { focus = 'toggle'; },
  };
  const links = {
    classList: {
      contains: key => classes.has(key),
      toggle: (key, value) => value ? classes.add(key) : classes.delete(key),
    },
    addEventListener: (_, handler) => register('link', handler),
    querySelector: () => homeLink,
    querySelectorAll: () => [homeLink, aboutLink],
  };
  doc.querySelector = selector => ({ '.nav-toggle': toggle, '#primary-links': links, '.site-header': { offsetHeight: 59 } }[selector]);
  doc.getElementById = id => id === 'about' ? destination : null;
  vm.runInNewContext(read('script.js'), { document: doc, window: view, location, URL });

  assert.ok(rootClasses.has('js'));
  assert.equal(homeLink.getAttribute('aria-current'), 'page');
  sectionTop = 75;
  events.scroll();
  assert.equal(homeLink.getAttribute('aria-current'), undefined);
  assert.equal(aboutLink.getAttribute('aria-current'), 'location');

  events.toggle();
  assert.ok(classes.has('open'));
  assert.equal(attributes.get('aria-expanded'), 'true');
  events.keydown({ key: 'Escape' });
  assert.equal(focus, 'toggle');
  assert.equal(attributes.get('aria-expanded'), 'false');

  events.toggle();
  events.link({ target: { closest: () => ({ href: `${host}/#about` }) } });
  assert.equal(focus, 'destination');
  assert.ok(!classes.has('open'));
  assert.equal(attributes.get('aria-expanded'), 'false');
});
