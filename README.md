# Abdalrahman Mohammed | AI & Machine Learning Engineering

Project-first portfolio for an M.Sc. in Engineering student at Blekinge Institute of Technology. The site presents machine learning systems, data analytics, engineering coursework, and public summaries of ongoing industry collaborations.

[Visit the portfolio](https://aabb00dd.github.io/)

![Portfolio homepage showing the AI and machine learning focus and featured projects.](docs/portfolio-preview.webp)

## Stack and structure

The portfolio uses static HTML, CSS, and a small navigation script. The dark editorial layout uses sourced project previews and a shared case-study template. A Node.js build generates complete pages, including case studies that support direct navigation on GitHub Pages.

| Path | Purpose |
| --- | --- |
| [site/content.mjs](site/content.mjs) | Evidence, metrics, links, experience, and technical skills |
| [site/build.mjs](site/build.mjs) | Shared page layouts and static HTML, sitemap, and robots generation |
| [projects/](projects/) | Generated case study pages |
| [assets/](assets/) | Project previews, portrait, font, favicon, and social image |
| [tests/](tests/) | Navigation, generated links, and case-study checks |

## Build and preview

Use Node.js 24 and Python 3 for the local server. Run from the repository root:

```sh
npm run build
npm run check
npm test
python3 -m http.server 4173 --bind 127.0.0.1
```

Open [the local homepage](http://127.0.0.1:4173/) or a standalone case such as [Movie MLOps](http://127.0.0.1:4173/projects/movie-mlops/). The Node.js scripts use the standard library.

## Update a project

1. Edit the project record in [site/content.mjs](site/content.mjs). Each record supplies a route, summary, group, evidence, technical approach, contribution, results, and limitations.
2. Use a project-owned screenshot or an accurate diagram. Supply descriptive alternative text and intrinsic image dimensions. Label historical results and explain their evaluation conditions.
3. Run the build and checks. Commit the generated HTML and sitemap alongside the source.

The [RAG case study outline](docs/rag-case-study.md) is a draft. Add it to the site when public implementation and evaluation evidence are available.

## Deploy

GitHub Pages serves the committed static files from the repository root. The current workflow checks generated files, tests, and rebuild consistency on pushes and pull requests. A change to the Pages source or a runtime service is unnecessary. After merging an approved pull request to `main`, verify the homepage and an individual case study at the canonical website address.

## Evidence and attribution

Project previews are optimized copies of assets from the [Movie MLOps repository](https://github.com/aabb00dd/Movie-Revenue-Prediction-MLOps-Pipeline), the [Olist analytics repository](https://github.com/aabb00dd/ecommerce-customer-sales-dashboard), and the [BTH coursework repository](https://github.com/aabb00dd/BTH-Engineering-Coursework). Those repositories provide original authorship, project licenses, and dataset terms. The site uses the existing portfolio portrait. Space Grotesk is self-hosted under the [SIL Open Font License](assets/space-grotesk-OFL.txt).

## Applied research and security coursework

- [Machine Learning Internship at NKT](projects/nkt-machine-learning-internship/) summarizes the completed industrial imaging benchmark using the authorized internship record.
- [Sonar Denoising](projects/sonar-denoising/) draws its comparison chart from the [archived ten-epoch run](https://raw.githubusercontent.com/aabb00dd/Sonar-Denoising/94dd6bb9a71e0b17329d273c05fca4b72f706dd5/loss%20res). Each point is the median masked training MSE across 22 image folders.
- [Adversarial Vulnerabilities in Facial Recognition Systems](projects/facial-robustness/) links to the [standalone coursework repository](https://github.com/aabb00dd/Adversarial-Vulnerabilities-in-Facial-Recognition-Systems) for methodology and historical results.
