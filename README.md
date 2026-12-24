# treymartinez-com

Public source for the new **Trey Martinez** website. It is published as a preview on GitHub Pages while `treymartinez.com` stays on GoHighLevel.

## Live vs. Preview Split

| Surface | Where it lives today | URLs |
|---|---|---|
| Live domain | GoHighLevel (hosts the live `$47` checkout and thank-you page) | `https://treymartinez.com`, checkout: `https://treymartinez.com/roofing-recovery-kit-checkout`, thank-you: `https://treymartinez.com/roofing-recovery-kit-thank-you` |
| New site preview | This repo, served by GitHub Pages | `https://createhouston.github.io/treymartinez-com/` |

Preview pages:

- Home: `https://createhouston.github.io/treymartinez-com/`
- Free Resources: `https://createhouston.github.io/treymartinez-com/free-resources/`
- Roofing Revenue Recovery Kit: `https://createhouston.github.io/treymartinez-com/roofing-recovery-kit/` (its 3 buy buttons link to the live GoHighLevel checkout on `treymartinez.com`)
- VSL: `https://createhouston.github.io/treymartinez-com/vsl/`

**`treymartinez.com` DNS is intentionally left pointing at GoHighLevel for now.** See the cutover checklist below before changing it.

## Locked Positioning and Avatar (Trey's Marketing OS)

- **Avatar:** `$1M to $5M` roofing companies with `2 to 8` sales reps or office staff that already generate or buy demand, but lose revenue between inquiry, estimate, and signed job (demand leakage).
- **Lead line:** *"We help roofing owners turn the demand they already paid for into profitable sold jobs."*
- **Never** lead with "marketing agency" or with software.
- **Turn away:** companies under `$1M` in annual revenue, companies with no existing demand or lead flow, solo operators with no sales or office capacity, and buyers looking for a cheap, leads-only agency.

## Offer Ladder

One path, presented in this order:

| Step | Offer | Price |
|---|---|---|
| 1 | Roofing Revenue Recovery Kit (72-hour measurable first win target) | `$47` |
| 2 | Lead Conversion Vault | `$97` |
| 3 | CREATE MARKETING Revenue OS | `$197/mo` |
| 4 | Revenue Growth Blueprint (7-business-day Clarity Guarantee) | `$2,500` |
| 5 | 6-Month Revenue Independence Program (45-Day Implementation and Capability-Transfer Guarantee) | `$15,000` |
| 6 | Advisory | `$5,000/mo` |

## Refund Policy

The `$47` Kit uses a **conditional 14-day refund**, aligned across the preview Kit page, the live checkout, and the delivery emails:

> Conditional 14-day refund: launch the kit and send 25+ compliant contacts within 14 days; if you get zero two-way responses, reply to your receipt email for a full refund.

Do not publish "30-day refund" anywhere for the Kit.

## Safe DNS Cutover Checklist (Do Not Flip Root DNS Directly)

The live `$47` checkout and thank-you page are served by GoHighLevel on `treymartinez.com`. Pointing the root domain at the new site before moving them would break the checkout link.

1. Move the GoHighLevel `$47` checkout and thank-you funnel onto a subdomain (for example `pay.treymartinez.com`) and confirm both load there.
2. Update the 3 buy buttons in `roofing-recovery-kit/index.html` to the new subdomain checkout URL, then publish and check each button.
3. Point `treymartinez.com` and `www.treymartinez.com` to the new site, then verify HTTP 200 on every page and confirm the live checkout still works end to end.
4. Reference: internal GoHighLevel funnel and workflow IDs are kept in the private `createhouston/create-skills` repo (`docs/treymartinez-system-map.md`).

## Repo Notes

- Static HTML, CSS, and JS only. Anything committed here is public.
- Keep internal IDs, private links, and credentials out of this repo.
- Keep copy free of em dashes.
