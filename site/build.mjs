import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { certificates, coursework, experiences, person, projects, skills } from './content.mjs';

const root = new URL('../', import.meta.url);
const cvFile = '/assets/abdalrahman-mohammed-cv.pdf';
const contact = `mailto:${person.email}`;
const canonical = path => `${person.url}${path}`;
const projectPath = slug => `/projects/${slug}/`;
const escape = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

const pages = new Map();

function nav() {
  const links = [
    ['Home', '/'], ['Projects', '/#projects'], ['Experience', '/#experience'],
    ['Skills', '/#skills'], ['About', '/#about'], ['Contact', '/#contact'],
  ];
  return `<header class="site-header">
    <nav class="shell navigation" aria-label="Primary">
      <a class="brand" href="/" aria-label="AM. Abdalrahman Mohammed home">AM<span>.</span></a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="primary-links">Menu</button>
      <ul class="nav-links" id="primary-links">
        ${links.map(([text, path]) => `<li><a href="${path}">${text}</a></li>`).join('')}
        <li><a class="button button-outline nav-cv" href="${cvFile}" download>Download CV</a></li>
      </ul>
    </nav>
  </header>`;
}

function html({ path, title, description, body, social = '/assets/social.jpg', home = false, cv = false }) {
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
  <meta name="theme-color" content="#f7f5ef">
  <link rel="canonical" href="${canonical(path)}">
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/style.css">
  ${Object.entries(meta).map(([property, value]) => `<meta property="${property}" content="${escape(value)}">`).join('\n  ')}
  <meta name="twitter:card" content="summary_large_image">
  ${home ? `<script type="application/ld+json">${JSON.stringify(profile).replaceAll('<', '\\u003c')}</script>` : ''}
  ${cv ? '<meta name="robots" content="noindex">' : '<script defer src="/script.js"></script>'}
</head>
<body${cv ? ' class="cv-page"' : ''}>
  ${cv ? '' : `<a class="skip-link" href="#main-content">Skip to content</a>${nav()}`}
  <main id="main-content" tabindex="-1">${body}</main>
  ${cv ? '' : `<footer class="shell footer"><span>${person.name}</span><a href="/">Back to portfolio</a></footer>`}
</body>
</html>
`.replace(/[ \t]+$/gm, '');
}

function tags(stack) {
  return `<ul class="tags" aria-label="Technologies">${stack.map(technology => `<li>${escape(technology)}</li>`).join('')}</ul>`;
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

function card(project) {
  const heading = project.group === 'featured' ? 'h3' : 'h4';
  return `<article class="project-card">
  ${project.preview ? `<figure class="card-image">${image(project.preview)}<figcaption>${escape(project.preview.caption)}</figcaption></figure>` : diagram(project)}
  <div class="card-body">
    <p class="project-status">${escape(project.status)}</p>
    <${heading}>${escape(project.title)}</${heading}>
    <p>${escape(project.summary)}</p>
    ${tags(project.stack)}
    ${project.metric ? `<p class="card-metric"><strong>${escape(project.metric[0])}</strong> <span>${escape(project.metric[1])}</span></p>` : ''}
    <div class="card-links">
      <a class="text-link" href="${projectPath(project.slug)}" aria-label="Read the ${escape(project.title)} case study">Case study <span aria-hidden="true">→</span></a>
      ${project.repo ? `<a class="text-link secondary-link" href="${project.repo}" aria-label="Open the repository for ${escape(project.title)}">Repository <span class="arrow-diagonal" aria-hidden="true">→</span></a>` : ''}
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
  <div>
    <p class="availability"><span aria-hidden="true"></span> Available for graduate roles · ${person.graduation}</p>
    <h1 id="name">Abdalrahman<br>Mohammed</h1>
    <p class="role">${escape(person.title)}</p>
    <p class="intro">I build reproducible ML pipelines, evaluate models, and package them as tested APIs and containers. I’m a final-year engineering student at BTH researching industrial computer vision with NKT.</p>
    <div class="actions">
      <a class="button button-primary" href="#projects">View projects <span aria-hidden="true">↓</span></a>
      <a class="button button-outline" href="${cvFile}" download>Download CV</a>
    </div>
    <div class="profile-links"><a href="${person.github}">GitHub <span class="arrow-diagonal" aria-hidden="true">→</span></a><a href="${person.linkedin}">LinkedIn <span class="arrow-diagonal" aria-hidden="true">→</span></a></div>
  </div>
  <figure class="hero-portrait">
    <img src="/assets/portrait.webp" alt="Abdalrahman Mohammed" width="400" height="400" fetchpriority="high">
    <figcaption>Karlskrona, Sweden</figcaption>
  </figure>
</section>
<section class="shell section" id="projects">
  <div class="section-title"><h2>Featured projects</h2></div>
  <div class="card-grid">${cards('featured')}</div>
  <div class="project-group">
    <div class="section-title"><h3>BTH Engineering Coursework</h3><a class="text-link" href="${coursework}">Coursework repository <span class="arrow-diagonal" aria-hidden="true">→</span></a></div>
    <div class="card-grid">${cards('coursework')}</div>
  </div>
  <div class="project-group">
    <div class="section-title"><h3>Applied research and industry work</h3></div>
    <div class="card-grid research-grid">${cards('research')}</div>
  </div>
</section>
<section class="experience-band" id="experience">
  <div class="shell section">
    <div class="section-title"><h2>Experience</h2></div>
    <div class="timeline">
    ${experiences.map(item => `<article>
      <p class="project-status">${escape(item.period)}</p>
      <div>
        <h3>${escape(item.title)}</h3>
        <p class="organization">${escape(item.organization)}</p>
        <p>${escape(item.description)}</p>
        ${item.project ? `<a class="text-link" href="${projectPath(item.project)}">View ${escape(item.organization)} case study <span aria-hidden="true">→</span></a>` : ''}
      </div>
    </article>`).join('')}
    </div>
  </div>
</section>
<section class="shell section" id="skills">
  <div class="section-title"><h2>Technical skills</h2></div>
  <dl class="skills-grid">${skills.map(([name, list]) => `<div><dt>${escape(name)}</dt><dd>${escape(list)}</dd></div>`).join('')}</dl>
</section>
<section class="shell section about" id="about">
  <div class="section-title"><h2>About</h2></div>
  <div>
    <p>I’m completing an M.Sc. in Engineering specializing in Artificial Intelligence and Machine Learning at Blekinge Institute of Technology. I expect to graduate in June 2027.</p>
    <p>My current interests include industrial inspection, reproducible ML evaluation, and retrieval-augmented generation, especially how to evaluate retrieval quality and when an answer should abstain.</p>
    <h3>Certifications</h3>
    <ul class="certificates">${certificates.map(([name, url]) => `<li><a class="text-link" href="${url}">${escape(name)}</a> · 2026</li>`).join('')}</ul>
  </div>
</section>
<section class="shell section" id="contact">
  <div class="contact-panel">
    <div><h2>Get in touch</h2><p>Open to graduate and junior roles in AI, machine learning, data, and software engineering from June 2027.</p></div>
    <div class="actions"><a class="button button-primary" href="${contact}">Email me</a><a class="button button-outline" href="${person.linkedin}">LinkedIn</a><a class="button button-outline" href="${person.github}">GitHub</a></div>
  </div>
</section>`;
}

function study(project) {
  return `
<div class="shell study">
  <a class="text-link back-link" href="/#projects"><span aria-hidden="true">←</span> All projects</a>
  <header class="study-heading">
    <p class="project-status">${escape(project.status)}${project.period ? ` · ${escape(project.period)}` : ''}</p>
    <h1>${escape(project.title)}</h1>
    <p class="intro">${escape(project.summary)}</p>
    ${tags(project.stack)}
    ${project.repo ? `<a href="${project.repo}" class="button button-outline">View repository <span class="arrow-diagonal" aria-hidden="true">→</span></a>` : ''}
  </header>
  ${project.metric ? `<p class="study-metric"><strong>${escape(project.metric[0])}</strong> ${escape(project.metric[1])}</p>` : ''}
  ${project.preview ? `<figure class="study-image">${image(project.preview, false)}<figcaption>${escape(project.preview.caption)}</figcaption></figure>` : ''}
  <section class="study-section"><h2>The problem</h2><p>${escape(project.problem)}</p></section>
  <section class="study-section"><h2>Technical approach</h2><div><p>${escape(project.approach)}</p>${diagram(project)}</div></section>
  <section class="study-section"><h2>My contribution</h2><p>${escape(project.contribution)}</p></section>
  <section class="study-section"><h2>Results and evaluation</h2><ul class="study-results">${project.results.map(result => `<li>${escape(result)}</li>`).join('')}</ul></section>
  <section class="study-section"><h2>Limitations</h2><p>${escape(project.limits)}</p></section>
</div>`;
}

function cv() {
  const repo = slug => projects.find(project => project.slug === slug).repo;
  const items = [
    ['Movie Revenue Prediction MLOps Pipeline', 'Mar – Jun 2026', 'Developed the XGBoost and MLflow pipeline, containerized FastAPI service, and GitHub Actions verification. The original study reported over 1.15 million raw records. An earlier run reported 0.904 ROC-AUC and 0.825 F1 before the evaluation correction.', repo('movie-mlops')],
    ['E-Commerce Customer & Sales Analytics', 'Jan – Mar 2026', 'Built a SQLite and Python pipeline and Excel dashboard for Olist sales, orders, and delivery. The archived analysis covers 96,478 delivered orders and reports R$15.49 million in item revenue.', repo('ecommerce-analytics')],
    ['Facial Recognition Robustness', 'Oct 2025 – Jan 2026', 'Fine-tuned ResNet-18 and ResNet-101 using PyTorch. The historical coursework study reports 92.35% and 95.63% clean test accuracy, respectively. ResNet-101 digital patch misclassification fell from 95.08% to 3.28% in the evaluated defense condition.', repo('facial-robustness')],
  ];
  return `<article class="cv">
  <header>
    <h1>${person.name}</h1>
    <p class="cv-title">${escape(person.title)}</p>
    <p>Karlskrona, Sweden · <a href="${contact}">${person.email}</a></p>
    <p><a href="${person.linkedin}">LinkedIn</a> · <a href="${person.github}">GitHub</a> · <a href="${canonical('/')}">Portfolio</a></p>
  </header>
  <section><h2>Profile</h2><p>Final-year M.Sc. in Engineering student specializing in Artificial Intelligence and Machine Learning at Blekinge Institute of Technology. Expected graduation June 2027. Experience across industrial computer vision, end-to-end machine learning, and software engineering.</p></section>
  <section><h2>Experience</h2>${experiences.filter(item => item.organization !== 'Blekinge Institute of Technology').map(item =>
    `<div class="cv-entry"><h3>${escape(item.title)} · ${escape(item.organization)}</h3><p class="cv-date">${escape(item.period)}</p><p>${escape(item.description)}</p></div>`).join('')}</section>
  <section><h2>Selected projects</h2>${items.map(([name, date, detail, repo]) =>
    `<div class="cv-entry"><h3><a href="${repo}">${escape(name)}</a></h3><p class="cv-date">${escape(date)}</p><p>${escape(detail)}</p></div>`).join('')}</section>
  <section><h2>Education</h2><div class="cv-entry"><h3>Blekinge Institute of Technology</h3><p class="cv-date">Aug 2022 – Jun 2027</p><p>M.Sc. in Engineering, Artificial Intelligence and Machine Learning. Student Ambassador and Student Mentor.</p></div></section>
  <section><h2>Technical skills</h2>${skills.map(([name, list]) => `<p><strong>${escape(name)}</strong> · ${escape(list)}</p>`).join('')}</section>
  <section><h2>Certifications and languages</h2>${certificates.map(([name, url]) => `<p><a href="${url}">${escape(name)}</a> · 2026</p>`).join('')}<p>Arabic (native), English and Swedish (full professional proficiency).</p></section>
</article>`;
}

pages.set('index.html', html({
  path: '/', title: `${person.name} | ${person.title}`,
  description: 'Portfolio of Abdalrahman Mohammed, a final-year BTH AI and Machine Learning engineering student. Explore projects in MLOps, analytics, computer vision, and software engineering.',
  body: home(), home: true,
}));

for (const project of projects) {
  pages.set(`projects/${project.slug}/index.html`, html({
    path: projectPath(project.slug), title: `${project.title} | ${person.name}`,
    description: project.summary, body: study(project),
    social: project.preview ? `/assets/${project.preview.src}` : undefined,
  }));
}

pages.set('cv/index.html', html({
  path: '/cv/', title: `CV | ${person.name}`,
  description: 'Curriculum vitae for Abdalrahman Mohammed.',
  body: cv(), cv: true,
}));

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
