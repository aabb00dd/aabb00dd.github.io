const assert = require('node:assert/strict');
const { existsSync, readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const root = resolve(__dirname, '..');
const html = readFileSync(resolve(root, 'index.html'), 'utf8');

test('local references, anchor targets and accessible nav controls resolve', () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length, 'duplicate ID');
  for (const [, reference] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    if (reference.startsWith('#')) {
      assert.ok(ids.includes(reference.slice(1)), reference);
    } else if (!/^[\w+.-]+:/.test(reference)) {
      assert.ok(existsSync(resolve(root, reference)), reference);
    }
  }
  assert.match(html, /aria-expanded="false" aria-controls="primary-links"/);
  assert.ok(ids.includes('primary-links'));
  for (const [link] of html.matchAll(/<a\b[^>]*\btarget="_blank"[^>]*>/g)) {
    assert.match(link, /\brel="[^"]*\bnoopener\b[^"]*"/);
  }
});

test('mobile menu state and focus stay synchronized', () => {
  const events = {};
  const register = (key, handler) => { events[key] = handler; };
  const rootClasses = new Set();
  const doc = { documentElement: { classList: rootClasses }, addEventListener: register };
  const attributes = new Map([['aria-expanded', 'false']]);
  const classes = new Set();
  const year = {};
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
  doc.querySelector = selector => ({ '.nav-toggle': toggle, '#primary-links': links, '#year': year }[selector]);
  doc.getElementById = id => id === 'about' ? destination : null;
  vm.runInNewContext(readFileSync(resolve(root, 'script.js'), 'utf8'), { document: doc });

  assert.ok(rootClasses.has('js'));
  assert.equal(year.textContent, new Date().getFullYear());
  events.toggle();
  assert.ok(classes.has('open'));
  assert.equal(attributes.get('aria-expanded'), 'true');
  events.keydown({ key: 'Escape' });
  assert.equal(focus, 'toggle');
  assert.equal(attributes.get('aria-expanded'), 'false');

  events.toggle();
  events.link({ target: { closest: () => ({ hash: '#about' }) } });
  assert.equal(focus, 'destination');
  assert.ok(!classes.has('open'));
  assert.equal(attributes.get('aria-expanded'), 'false');
});
