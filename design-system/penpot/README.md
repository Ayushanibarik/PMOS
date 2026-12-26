# CycleAware Design System — Penpot Artboards & Iteration Log

> **Identity Guardrail:** Authored completely from scratch for **CycleAware**. Zero reused templates — neither ZeroTrust Twin's dark obsidian developer-tool UI nor generic pink/lavender period-tracker clichés.

## Artboards (Penpot-Compatible SVG + W3C DTCG Tokens)
| File | Purpose |
| :--- | :--- |
| `tokens.json` | W3C DTCG design tokens (`primitive` → `semantic` → `typography` responsive modes → `radius` dual density → `elevation` → `motion`). Import directly into Penpot Design Tokens. |
| `00-ui-audit.svg` | Legacy 4-Point UI Audit documenting 11 color families, 8 radii, 8 shadow tokens, 17 `alert()/confirm()` files, broken props (`pai`, `betaDrift`), hardcoded date, missing favicon, and buzzword subtitle. |
| `01-design-system-spec.svg` | Bespoke Continuous Rhythm monogram, Cypress/Terracotta/Parchment/Clinical scales with WCAG AA/AAA contrast ratios, `Newsreader` + `Source Sans 3` + `IBM Plex Mono` type scale, component primitives, dual role radii. |
| `02-public-landing-v1.svg` → `02-public-landing-v2.svg` | Public Landing iteration: replaced 3-box SaaS hero with asymmetric editorial layout, bespoke 6-cycle cadence curve with 21–35d reference band, and ruled editorial columns. |
| `03-patient-dashboard-v1.svg` → `03-patient-dashboard-v2.svg` | Patient Sanctuary iteration: replaced cold 4-KPI-card row with a bespoke Cycle Arc Ring hero, grouped sidebar navigation, inline hairline stats, gentle check-in block, and calm crisis helpline footer. |
| `04-clinician-workbench-v1.svg` → `04-clinician-workbench-v2.svg` | Clinician Workbench iteration: replaced single-column tab stack with a persistent 3-column master-detail layout (authorized roster + high-density tabular canvas + sticky Rotterdam/differential rail). |
| `05-mobile-flows.svg` | 390×844 mobile layouts for Patient Sanctuary (bottom nav), Cycle Calendar, and ASHA Daylight High-Contrast Field Mode (`48px+` touch targets). |

## Iteration Summary
1. **Pass 1 (Audit):** Quantified inconsistency across 45 frontend files and surfaced 2 silently missing data props (`pai`, `betaDrift`).
2. **Pass 2 (V1 Wireframes):** Established separate palettes and typography, then self-critiqued boxed layouts, weak focal points, and low clinical workflow speed.
3. **Pass 3 (V2 Production Spec):** Flattened nesting to hairline dividers, introduced original cycle cadence & cycle arc visualizations, split role densities (`14px` patient linen vs `6px` clinical slate-white with `IBM Plex Mono` tabular numerals), removed every `alert()`/`confirm()` in favor of inline toasts, and added persistent mobile bottom navigation + clinician/admin shells.
