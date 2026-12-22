# shubhaseesh.dev

My portfolio. Press **Inspect** on any page and each part names itself, explains why it exists and links to its code.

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
| A job                  | Add an `.mdx` file to `apps/web/content/experience`.                                             |
| A CV download          | Save it as `apps/web/public/cv.pdf`. The button appears by itself.                               |
| A homepage section     | Add a component to `src/sections`, then one line to `src/config/sections.ts`.                    |
| A lab experiment       | Add a folder to `src/features`, a page in `src/app/lab`, and an entry in `src/sections/lab.tsx`. |
| Another app or package | Add a folder to `apps/` or `packages/`.                                                          |

To hide a section, set `enabled: false` in `src/config/sections.ts`. Name, email and links are in `src/config/site.ts`. Colours are at the top of `src/app/globals.css`.

## Put it online with Vercel

1. In Vercel, choose **Add New > Project** and import this repository.
2. Set **Root Directory** to `apps/web`. Leave the other settings as they are.
3. Add the environment variable `NEXT_PUBLIC_SITE_URL` with the site's full address, such as `https://shubhaseesh.dev`. Link previews and the sitemap use it.
4. Deploy. After that, each push to the production branch goes live.

If Vercel doesn't pick `develop` as the production branch, change it in the project settings.
