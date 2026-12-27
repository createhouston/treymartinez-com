# treymartinez-com

Public source for the **Trey Martinez** website. `treymartinez.com` is now live on GitHub Pages from this repo. The `$47` checkout and thank-you page stay on GoHighLevel at `pay.createmarketing.io`.

## Live Site

| Surface | Where it lives | URLs |
|---|---|---|
| Website | This repo, served by GitHub Pages | `https://treymartinez.com` |
| `$47` checkout | GoHighLevel on `pay.createmarketing.io` | checkout: `https://pay.createmarketing.io/roofing-recovery-kit-checkout`, thank-you: `https://pay.createmarketing.io/roofing-recovery-kit-thank-you` |

Public pages:

- Home: `https://treymartinez.com/`
- Free Resources: `https://treymartinez.com/free-resources/`
- Roofing Revenue Recovery Kit: `https://treymartinez.com/roofing-recovery-kit/` (its 3 buy buttons link to the GoHighLevel checkout on `pay.createmarketing.io`)
- VSL: `https://treymartinez.com/vsl/`

The root `CNAME` file sets the GitHub Pages custom domain to `treymartinez.com`. The GitHub Pages preview URL `https://createhouston.github.io/treymartinez-com/` redirects to the custom domain once DNS points here.

## Refund Policy

The `$47` Kit uses a **conditional 14-day refund**, aligned across the Kit page, the live checkout, and the delivery emails:

> Conditional 14-day refund: launch the kit and send 25+ compliant contacts within 14 days; if you get zero two-way responses, reply to your receipt email for a full refund.

Do not publish "30-day refund" anywhere for the Kit.

## DNS Notes

1. `pay.createmarketing.io` is a CNAME to `sites.ludicrous.cloud` and serves the GoHighLevel `$47` checkout and thank-you funnel.
2. The 3 buy buttons in `roofing-recovery-kit/index.html` point to `https://pay.createmarketing.io/roofing-recovery-kit-checkout`.
3. `treymartinez.com` and `www.treymartinez.com` should point at GitHub Pages. After DNS resolves, verify HTTP 200 on every public page and confirm the live checkout still works end to end.
4. Reference: internal GoHighLevel funnel and workflow IDs are kept in the private `createhouston/create-skills` repo (`docs/treymartinez-system-map.md`).

## Repo Notes

- Static HTML, CSS, and JS only. Anything committed here is public.
- Keep internal IDs, private links, and credentials out of this repo.
- Keep copy free of em dashes.
