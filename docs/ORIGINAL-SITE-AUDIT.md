# Audit of the original `nicksonworks` site

An unchanged copy of the original site is kept in
`legacy/nicksonworks-original/`. It is not part of the build.

## What the archive contained

- `index.html`: one hand-written page of about 2,400 lines, with inline CSS
  and JavaScript and no build step. It was the source code, not a compiled
  bundle.
- Four 1024×1024 PNGs, all generated with Gemini (each has the Gemini
  watermark):
  - `background.png`: an illustrated avatar on a purple background, used in
    About
  - `gemini_generated_image_9xpdca9xpdca9xpd.png`: purple glass ribbons, used
    as the hero background
  - `gemini_generated_image_imragiimragiimra.png`: a mock-up of a Nigerian food
    site with garbled text, used for Goodylicious
  - `gemini_generated_image_pqiborpqiborpqib.png`: a mock-up of a beauty site
    with garbled text, used for Lo Ma's
- `__MACOSX/`: macOS metadata, with no content.

## Content carried over

| Content | Where it lives now |
| --- | --- |
| Goodylicious Foods: E-commerce, problem, solution and impact text, live URL `https://goodylicousfoodss.netlify.app/` | Seeded project (the URL spelling is kept exactly as in the original) |
| Lo Ma's Empires: beauty and salon, problem, solution and impact text, live URL `https://lomasempires.netlify.app/` | Seeded project |
| DeFi Dashboard (in progress): problem, solution and status text | Seeded project with build status "In progress" |
| GitHub `https://github.com/NicksonX`, X `https://x.com/WEB3_NICKS` | Settings → Social links |
| "Available worldwide (remote)" | Profile → Location |
| Web3 and smart-contract work mentioned in the hero and services | Skills → Development technologies (Web3 integrations, Smart contracts) |
| Service themes: website and web-app development, consulting, maintenance | Merged into the eight services from the new brief |

## Not carried over, and why

| Item | Reason |
| --- | --- |
| Stats "3+ years", "20+ projects", "100% client satisfaction" | The new brief asks for no unsupported claims. Add verified figures to your biography if you want them. |
| Blog cards ("Why performance should be your first priority", and others) | They had no articles behind them |
| Email `nicksonlabss@gmail.com` | Replaced by the addresses in the new brief (`web3kelep@gmail.com`, `nixonlabs@gmail.com`) |
| AI images | None is a real photo of Nick or a real screenshot of the live sites, and the mock-ups contain garbled text and watermarks. They are kept untouched in `legacy/`. |

## Defects in the original

1. Images were referenced as `Gemini_Generated_Image_…png`, but the files are
   named in lowercase. On case-sensitive hosting (Netlify, Vercel, Linux) all
   of these images break.
2. The CSS referenced `url("images/background.png")`, but there is no
   `images/` folder.
3. The Lo Ma's "Check It Out" link used the full project mock-up image as its
   20×20 arrow icon.
4. In the About section, a stray `</div>` closed `.about-content` before the
   text column, so the intended two-column grid never formed.
5. The contact form faked success. It showed "Message Sent!" after a 1.5
   second timer and sent nothing.
6. The copyright was hardcoded to "© 2025 Nick'sLab", which doesn't match the
   brand.
7. The hero headline had a grammar error ("Websites That Turns").
8. A handler on every `a[href^="#"]` link called `preventDefault()` and
   duplicated native smooth scrolling.
9. There was no handling for reduced motion: a particle canvas animated
   constantly, the buttons pulsed, and the scroll hint bounced.
10. Emoji were used as icons throughout.
11. The purple gradient palette did not match the NICKSON LABS brand colors.
12. The page shipped 6.5 MB of unoptimized PNGs.
