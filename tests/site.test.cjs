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
  const pages = ['/', '/cv/', ...projects.map(project => `/projects/${project.slug}/`)];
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
    if (page !== '/cv/') {
      assert.match(contents, /aria-expanded="false" aria-controls="primary-links"/);
      assert.ok(ids.includes('primary-links'));
    }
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
    for (const heading of ['The problem', 'Technical approach', 'My contribution', 'Results and evaluation', 'Limitations']) {
      assert.ok(html.includes(`<h2>${heading}</h2>`), route);
    }
    assert.ok(project.preview || project.diagram.length > 1, route);
  }
  assert.ok(!sitemap.includes('/cv/'));
  assert.ok(read('robots.txt').includes(`Sitemap: ${host}/sitemap.xml`));
  assert.ok(existsSync(join(root, 'assets/social.jpg')));
});

test('the hero and navigation download a published PDF', () => {
  const path = '/assets/abdalrahman-mohammed-cv.pdf';
  const home = read('index.html');
  assert.equal(home.split(`href="${path}" download`).length - 1, 2);
  assert.equal(readFileSync(join(root, routeFile(path))).subarray(0, 5).toString(), '%PDF-');
  assert.match(read('cv/index.html'), /name="robots" content="noindex"/);
});

test('mobile menu state and focus stay synchronized', () => {
  const events = {};
  const register = (key, handler) => { events[key] = handler; };
  const rootClasses = new Set();
  const doc = { documentElement: { classList: rootClasses }, addEventListener: register };
  const attributes = new Map([['aria-expanded', 'false']]);
  const classes = new Set();
  const location = new URL(host);
  let focus = '';
  const destination = {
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
  };
  doc.querySelector = selector => ({ '.nav-toggle': toggle, '#primary-links': links }[selector]);
  doc.getElementById = id => id === 'about' ? destination : null;
  vm.runInNewContext(read('script.js'), { document: doc, location, URL });

  assert.ok(rootClasses.has('js'));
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
