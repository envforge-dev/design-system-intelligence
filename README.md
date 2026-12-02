# Design System Intelligence (DSI) v0.1
A provider-neutral design-system workflow and deterministic local engine for original client DESIGN.md files. Use with an AI coding assistant for creative judgment, or run the standalone CLI. No model API, package install or runtime dependencies; Node.js 20+.

## Quick start
```sh
node dsi.mjs library
node dsi.mjs reference apple
node dsi.mjs industries
node dsi.mjs generate examples/brief.json system.json
node dsi.mjs validate system.json
node dsi.mjs design-md system.json DESIGN.md
node dsi.mjs css system.json tokens.css
node dsi.mjs compare system.json system.json
node --test tests/*.test.mjs
```
Output paths are create-only. Without an output path, generate, design-md and css print to stdout.

## How it works
Provide real name, offer, audience, main visitor question and one of six industries: corporate, product, retail, hospitality, software, education. Optional accent is a supplied opaque hex color; otherwise a proposed starting color is used. The engine selects original starter token ranges, calculates responsive sizes and checks opaque text contrast at 4.5:1. The assistant must refine the composition, imagery, typography and brand choices with client evidence. The fictional example is not an actual company.

## Reference collection
84 upstream analyses are indexed at a pinned VoltAgent commit, ten included locally as reference-only text. The remainder are links, not copied files. These are community analyses, not official brand guidelines or rights grants. See [NOTICE](NOTICE.md). No external assets, fonts, installers or scripts bundled. The generator does not train on or parse those brand files; its six original profiles use general design principles. Never copy a brand's complete design identity.

## Use with AI
Read [SKILL.md](SKILL.md), validate the brief, study relevant references selectively, generate and critique a client-specific design system. The generated JSON/CSS/Markdown can be consumed by Web Design Intelligence; no automatic cross-repo changes or integration dependency.

## Limits
Token validation is not a rendered accessibility audit, originality measure or production approval. Browser/device verification, human design comparison, additional profile research and original source licensing remain separate. No claim of machine learning, autonomous AI or superior design quality. Original project licence pending owner selection.
