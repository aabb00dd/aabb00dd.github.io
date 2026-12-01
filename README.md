# Abdalrahman Mohammed | AI & Machine Learning Engineering

Project-first portfolio for an M.Sc. in Engineering student at Blekinge Institute of Technology. The site presents machine learning systems, data analytics, engineering coursework, and public summaries of ongoing industry collaborations.

[Visit the portfolio](https://aabb00dd.github.io/)

![Portfolio homepage with graduation and availability, CV download, and featured project previews.](docs/portfolio-preview.webp)

## Stack and structure

The portfolio uses static HTML, CSS, and a small JavaScript menu. A Node.js build generates complete pages, including case studies that support direct navigation on GitHub Pages.

| Path | Purpose |
| --- | --- |
| [site/content.mjs](site/content.mjs) | Evidence, metrics, links, experience, and technical skills |
| [site/build.mjs](site/build.mjs) | Shared page layouts and static HTML, sitemap, and robots generation |
| [projects/](projects/) | Generated case study pages |
| [cv/](cv/) | HTML source page for the public printable CV |
| [assets/](assets/) | Public CV, screenshots, portrait, font, and favicon |
| [tests/](tests/) | Navigation, generated links, routes, and CV download checks |

## Build and preview

Use Node.js 24 and Python 3 for the local server. Run from the repository root:

```sh
npm run build
npm run check
npm test
python3 -m http.server 4173 --bind 127.0.0.1
```

Open [the local homepage](http://127.0.0.1:4173/) or a standalone case such as [Movie MLOps](http://127.0.0.1:4173/projects/movie-mlops/). The Node.js scripts use the standard library.

## Update a project or CV

1. Edit the project record in [site/content.mjs](site/content.mjs). Each record supplies a route, summary, group, evidence, technical approach, contribution, results, and limitations.
2. Use a project-owned screenshot or an accurate diagram. Supply descriptive alternative text and intrinsic image dimensions. Label historical results and explain their evaluation conditions.
3. Run the build and checks. Commit the generated HTML and sitemap alongside the source.
4. For a CV change, preview [the printable CV](http://127.0.0.1:4173/cv/) and print to PDF with A4 paper and browser headers and footers disabled. Save as `assets/abdalrahman-mohammed-cv.pdf`. Confirm the PDF opens, its text is selectable, and the website's download controls fetch it.

The [RAG case study outline](docs/rag-case-study.md) is a draft. Add it to the site when public implementation and evaluation evidence are available.

## Deploy

GitHub Pages serves the committed static files from the repository root. The current workflow checks generated files, tests, and rebuild consistency on pushes and pull requests. A change to the Pages source or a runtime service is unnecessary. After merging an approved pull request to `main`, verify the homepage, an individual case study, and the CV at the canonical website address.

## Evidence and attribution

Project previews are optimized copies of assets from the [Movie MLOps repository](https://github.com/aabb00dd/Movie-Revenue-Prediction-MLOps-Pipeline), the [Olist analytics repository](https://github.com/aabb00dd/ecommerce-customer-sales-dashboard), and the [BTH coursework repository](https://github.com/aabb00dd/BTH-Engineering-Coursework). Those repositories provide original authorship, project licenses, and dataset terms. The site uses the existing portfolio portrait. Manrope is self-hosted under the [SIL Open Font License](assets/manrope-OFL.txt).
