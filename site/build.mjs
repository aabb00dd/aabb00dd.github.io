import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { certificates, coursework, experiences, person, projects, skills } from './content.mjs';

const root = new URL('../', import.meta.url);
const contact = `mailto:${person.email}`;
const canonical = path => `${person.url}${path}`;
const projectPath = slug => `/projects/${slug}/`;
const escape = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

const pages = new Map();

function nav(home) {
  const links = [
    ['Home', '/'], ['Projects', '/#projects'], ['Experience', '/#experience'],
    ['Skills', '/#skills'], ['About', '/#about'], ['Contact', '/#contact'],
  ];
  return `<header class="site-header">
    <nav class="shell navigation" aria-label="Primary">
      <a class="brand" href="/" aria-label="AM. Abdalrahman Mohammed home">AM<span>.</span></a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="primary-links">Menu</button>
      <ul class="nav-links" id="primary-links">
        ${links.map(([text, path]) => {
          const current = home ? path === '/' ? 'page' : '' : path === '/#projects' ? 'location' : '';
          return `<li><a href="${path}"${current ? ` aria-current="${current}"` : ''}>${text}</a></li>`;
        }).join('')}
      </ul>
    </nav>
  </header>`;
}

function html({ path, title, description, body, social = '/assets/social.jpg', home = false }) {
  const meta = {
    'og:title': title,
    'og:description': description,
    'og:url': canonical(path),
    'og:site_name': person.name,
    'og:type': home ? 'profile' : 'article',
    'og:image': canonical(social),
    'og:image:alt': home ? 'Abdalrahman Mohammed’s engineering portfolio homepage' : title,
  };
  const profile = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: person.name,
    url: person.url,
    image: canonical('/assets/portrait.webp'),
    affiliation: { '@type': 'CollegeOrUniversity', name: 'Blekinge Institute of Technology' },
    sameAs: [person.github, person.linkedin],
  };
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(description)}">
  <meta name="theme-color" content="#101115">
  <link rel="canonical" href="${canonical(path)}">
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/style.css">
  ${Object.entries(meta).map(([property, value]) => `<meta property="${property}" content="${escape(value)}">`).join('\n  ')}
  <meta name="twitter:card" content="summary_large_image">
  ${home ? `<script type="application/ld+json">${JSON.stringify(profile).replaceAll('<', '\\u003c')}</script>` : ''}
  <script defer src="/script.js"></script>
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to content</a>${nav(home)}
  <main id="main-content" tabindex="-1">${body}</main>
  <footer class="shell footer"><span>${person.name}</span><a href="/">Portfolio home</a></footer>
</body>
</html>
`.replace(/[ \t]+$/gm, '');
}

function icon(name) {
  const paths = {
    right: 'M3 8h10m-4-4 4 4-4 4',
    down: 'M8 3v10m-4-4 4 4 4-4',
    external: 'M5 11 12 4m-5 0h5v5',
  };
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}

function stackList(stack) {
  return `<ul class="stack" aria-label="Technologies">${stack.map(technology => `<li>${escape(technology)}</li>`).join('')}</ul>`;
}

function image(preview, lazy = true) {
  return `<img src="/assets/${preview.src}" width="${preview.width}" height="${preview.height}" alt="${escape(preview.alt)}" ${lazy ? 'loading="lazy" ' : ''}decoding="async">`;
}

function diagram(project) {
  return `<figure class="diagram">
  <figcaption>${escape(project.diagramTitle ?? 'System architecture')}</figcaption>
  <ol>${project.diagram.map(step => `<li>${escape(step)}</li>`).join('')}</ol>
</figure>`;
}

function preview(project) {
  return `<figure class="project-preview">
  <div class="preview-frame">${image(project.preview)}</div>
  <figcaption>${escape(project.preview.caption)}</figcaption>
</figure>`;
}

function metric(project, className) {
  if (!project.metric) return '';
  const [value, description] = project.metric;
  return `<p class="${className}"><strong>${escape(value)}</strong><span>${escape(description)}</span></p>`;
}

function repository(project, className) {
  if (!project.repo) return '';
  return `<a class="${className}" href="${project.repo}" aria-label="GitHub repository for ${escape(project.title)}">GitHub repository ${icon('external')}</a>`;
}

function card(project) {
  const featured = project.group === 'featured';
  const heading = featured ? 'h3' : 'h4';
  const title = `<p class="project-status">${escape(project.status)}</p><${heading}>${escape(project.title)}</${heading}>`;
  return `<article class="project-card ${featured ? 'featured-card' : 'project-row'}">
  ${featured ? `<header class="feature-title">${title}</header>` : ''}
  ${project.preview ? preview(project) : diagram(project)}
  <div class="card-body">
    ${featured ? '' : title}
    <p class="card-summary">${escape(project.summary)}</p>
    ${stackList(project.stack.slice(0, 4))}
  </div>
  <div class="card-evidence">
    ${metric(project, 'card-metric')}
    <div class="card-links">
      <a class="text-link" href="${projectPath(project.slug)}" aria-label="View case study for ${escape(project.title)}">View case study ${icon('right')}</a>
      ${project.showRepoOnCard === false ? '' : repository(project, 'text-link secondary-link')}
    </div>
  </div>
</article>`;
}

function cards(group) {
  return projects.filter(project => project.group === group).map(card).join('\n');
}

function home() {
  return `
<section class="hero shell" aria-labelledby="name">
  <div class="hero-copy">
    <p class="role">${escape(person.title)}</p>
    <h1 id="name">${person.name}</h1>
    <p class="intro">I build reproducible ML pipelines and serve models through tested APIs and containers. In my final year at BTH, I’m researching industrial computer vision with NKT.</p>
    <p class="availability">Graduating ${person.graduation} · Open to graduate and junior engineering roles</p>
    <div class="actions">
      <a class="button button-primary" href="#projects">View projects ${icon('down')}</a>
      <a class="button button-outline" href="${person.github}">GitHub ${icon('external')}</a>
      <a class="button button-outline" href="${person.linkedin}">LinkedIn ${icon('external')}</a>
    </div>
  </div>
  <figure class="hero-portrait">
    <img src="/assets/portrait.webp" alt="Abdalrahman Mohammed" width="400" height="400">
    <figcaption>Karlskrona, Sweden</figcaption>
  </figure>
</section>
<section class="shell section projects" id="projects">
  <div class="section-title"><h2>Featured projects</h2></div>
  <div class="featured-list">${cards('featured')}</div>
  <section class="project-group" aria-labelledby="coursework-heading">
    <div class="group-title"><h3 id="coursework-heading">BTH Engineering Coursework</h3><a class="text-link" href="${coursework}">Coursework repository ${icon('external')}</a></div>
    <div class="project-list">${cards('coursework')}</div>
  </section>
  <section class="project-group" aria-labelledby="industry-work-heading">
    <div class="group-title"><h3 id="industry-work-heading">Applied Research and Industry Work</h3></div>
    <div class="project-list">${cards('research')}</div>
  </section>
</section>
<section class="shell section content-section" id="experience">
    <div class="section-title"><h2>Experience</h2></div>
    <div class="timeline">
    ${experiences.map(item => `<article>
      <p class="project-status">${escape(item.period)}</p>
      <div>
        <h3>${escape(item.organization)}</h3>
        <p class="position">${escape(item.title)}</p>
        <p>${escape(item.description)}</p>
        ${item.project ? `<a class="${item.projectAction ? 'button button-outline' : 'text-link'}" href="${projectPath(item.project)}" aria-label="View case study for ${escape(item.title)} at ${escape(item.organization)}">${escape(item.projectAction ?? 'View case study')} ${icon('right')}</a>` : ''}
      </div>
    </article>`).join('')}
    </div>
</section>
<section class="shell section content-section" id="skills">
  <div class="section-title"><h2>Technical expertise</h2></div>
  <dl class="skills-grid">${skills.map(([name, list]) => `<div><dt>${escape(name)}</dt><dd>${escape(list)}</dd></div>`).join('')}</dl>
</section>
<section class="shell section content-section about" id="about">
  <div class="section-title"><h2>Education &amp; background</h2></div>
  <div class="about-copy">
    <p>I’m completing an M.Sc. in Engineering specializing in Artificial Intelligence and Machine Learning at Blekinge Institute of Technology. I expect to graduate in June 2027.</p>
    <p>My current interests include industrial inspection, reproducible ML evaluation, and retrieval-augmented generation, especially how to evaluate retrieval quality and when an answer should abstain.</p>
    <h3>Certifications</h3>
    <ul class="certificates">${certificates.map(([name, url]) => `<li><a class="text-link" href="${url}">${escape(name)}</a> · 2026</li>`).join('')}</ul>
  </div>
</section>
<section class="shell section contact-panel" id="contact">
  <div><h2>Get in touch</h2><p>Open to graduate and junior roles in AI, machine learning, data, and software engineering from June 2027.</p></div>
  <div class="actions"><a class="button button-primary" href="${contact}">Email me</a><a class="button button-outline" href="${person.linkedin}">LinkedIn</a><a class="button button-outline" href="${person.github}">GitHub</a></div>
</section>`;
}

const studySections = [
  ['problem', 'The problem'],
  ['approach', 'Technical approach'],
  ['contribution', 'My contribution'],
  ['results', 'Results and evaluation'],
  ['limits', 'Limitations'],
];

function study(project) {
  const sources = project.sources?.map(([label, url]) => `<a class="text-link" href="${escape(url)}">${escape(label)} ${icon('external')}</a>`).join(' · ');
  const sectionContent = {
    problem: `<p>${escape(project.problem)}</p>`,
    approach: `<p>${escape(project.approach)}</p>${diagram(project)}`,
    contribution: `<p>${escape(project.contribution)}</p>`,
    results: `<ul class="study-results">${project.results.map(result => `<li>${escape(result)}</li>`).join('')}</ul>${sources ? `<p>${sources}</p>` : ''}`,
    limits: `<p>${escape(project.limits)}</p>`,
  };
  return `
<article class="shell study">
  <nav class="breadcrumbs" aria-label="Breadcrumb">
    <ol><li><a href="/">Home</a></li><li><a href="/#projects">Projects</a></li><li aria-current="page">${escape(project.title)}</li></ol>
  </nav>
  <div class="study-layout">
    <header class="study-heading">
      <p class="project-status">${escape(project.status)}${project.period ? ` · ${escape(project.period)}` : ''}</p>
      <h1>${escape(project.title)}</h1>
      <p class="intro">${escape(project.summary)}</p>
      ${stackList(project.stack)}
      ${repository(project, 'button button-outline')}
      ${metric(project, 'study-metric')}
    </header>
    <nav class="study-nav" aria-label="On this page">
      <p>On this page</p>
      <ul>${studySections.map(([id, title]) => `<li><a href="#${id}">${title}</a></li>`).join('')}</ul>
    </nav>
    <div class="study-content">
      ${project.preview ? `<figure class="study-image">
        <a href="/assets/${project.preview.src}" aria-label="Open full-size preview for ${escape(project.title)}">${image(project.preview, false)}</a>
        <figcaption>${escape(project.preview.caption)}</figcaption>
      </figure>` : ''}
      ${studySections.map(([id, title]) => `<section class="study-section" id="${id}" aria-labelledby="${id}-heading">
        <h2 id="${id}-heading">${title}</h2>${sectionContent[id]}
      </section>`).join('')}
      <a class="text-link all-projects" href="/#projects">All projects ${icon('right')}</a>
    </div>
  </div>
</article>`;
}

pages.set('index.html', html({
  path: '/', title: `${person.name} | ${person.title}`,
  description: 'Portfolio of Abdalrahman Mohammed, a final-year BTH AI and Machine Learning engineering student. Explore projects in MLOps, analytics, computer vision, and software engineering.',
  body: home(), home: true,
}));

for (const project of projects) {
  const brandedTitle = `${project.title} | ${person.name}`;
  pages.set(`projects/${project.slug}/index.html`, html({
    path: projectPath(project.slug), title: brandedTitle.length <= 70 ? brandedTitle : project.title,
    description: project.summary, body: study(project),
    social: project.preview ? `/assets/${project.preview.src}` : undefined,
  }));
}

const sonarPath = projectPath('sonar-denoising');
pages.set('projects/nkt-machine-learning-internship/index.html', `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Sonar Denoising</title>
  <meta name="robots" content="noindex">
  <meta http-equiv="refresh" content="0; url=${sonarPath}">
  <link rel="canonical" href="${canonical(sonarPath)}">
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <main class="shell section">
    <h1>Sonar Denoising</h1>
    <p><a class="text-link" href="${sonarPath}">Open the case study</a></p>
  </main>
</body>
</html>
`);

const routes = ['/', ...projects.map(project => projectPath(project.slug))];
pages.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map(path => `  <url><loc>${canonical(path)}</loc></url>`).join('\n')}\n</urlset>\n`);
pages.set('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${canonical('/sitemap.xml')}\n`);

const checkOnly = process.argv.includes('--check');
for (const [file, contents] of pages) {
  const target = new URL(file, root);
  if (checkOnly) {
    const current = await readFile(target, 'utf8');
    if (current !== contents) throw new Error(`${file} differs from its source. Run npm run build.`);
  } else {
    await mkdir(new URL(`${dirname(file)}/`, root), { recursive: true });
    await writeFile(target, contents);
  }
}
console.log(`${checkOnly ? 'Verified' : 'Built'} ${pages.size} static files.`);
