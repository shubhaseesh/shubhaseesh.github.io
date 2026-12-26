# shubhaseesh.github.io

My portfolio, with working demos of the kind of screens I build.

Built with Next.js, React, TypeScript, Tailwind CSS and MDX. Every page is static HTML, so it runs on any static host.

## Run it

Needs Node.js 22 or newer.

```bash
npm install -g pnpm@12
pnpm install
pnpm dev        # http://localhost:3000
```

| Command      | What it does                                                                                                              |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `pnpm build` | Builds the site into `apps/web/out`                                                                                       |
| `pnpm check` | Checks formatting, lint rules and types                                                                                   |
| `pnpm fix`   | Fixes formatting                                                                                                          |
| `pnpm test`  | Tests the built site in a browser. Run `pnpm build` first, and once: `pnpm --filter web exec playwright install chromium` |

## Add to it

| To add                 | Do this                                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------ |
| A project              | Add an `.mdx` file to `apps/web/content/work`. Copy an existing one for the fields.              |
| A blog post            | Add an `.mdx` file to `apps/web/content/blog`. The newest date comes first.                      |
| A job                  | Add an `.mdx` file to `apps/web/content/experience`.                                             |
| A CV download          | Save it as `apps/web/public/cv.pdf`. The button appears by itself.                               |
| A homepage section     | Add a component to `src/sections`, then one line to `src/config/sections.ts`.                    |
| A lab experiment       | Add a folder to `src/features`, a page in `src/app/lab`, and an entry in `src/sections/lab.tsx`. |
| A technology           | Save its logo in `apps/web/public/tech`, then add a line to `src/components/tech.tsx`.           |
| Another app or package | Add a folder to `apps/` or `packages/`.                                                          |

To hide a section, set `enabled: false` in `src/config/sections.ts`. Name and links are in `src/config/site.ts`. Colours are at the top of `src/app/globals.css`.

The logos come from [Devicon](https://devicon.dev), [Simple Icons](https://simpleicons.org), [Lobe Icons](https://github.com/lobehub/lobe-icons) and the projects themselves. They belong to their owners.

## How it goes live

Every push to `develop` is checked and tested, then published to https://shubhaseesh.github.io with GitHub Pages. If a check fails, the live site stays as it was.
