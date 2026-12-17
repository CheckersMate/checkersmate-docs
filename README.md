# CheckersMate Docs

![CheckersMate](assets/banner.png)

Documentation for CheckersMate: the wagered, turn-based checkers game
on Stellar. Start here if you are new to the project.

## Maintainers

| Name | Contact |
| --- | --- |
| amutacharity6-cloud | [@amutacharity6-cloud](https://github.com/amutacharity6-cloud) on GitHub |

## Community

GitHub Issues in this repo.

## What is in here

An Astro Starlight site (`src/content/docs/`):

- Introduction: what CheckersMate is and how a match works step by
  step.
- Protocol: match lifecycle and state machine, ELO model with worked
  numbers, rating brackets and stake caps (stakes 1–10 USDC), and
  the eight variants with their first-move rules.
- Guides: playing a rated P2P match, and free bot games.
- Contract reference: every public function, parameters, return
  types, who can call it, errors, and the events the indexer
  subscribes to.
- Developers: local setup with verified toolchain versions,
  architecture, and the backend API / frontend SDK reference.

The contract is deployed on Stellar testnet (2026-12-17):
[`CBQRX6MMPKQSMIPJA27UO7D2CFYBXKMTD2J7XF6O2SUKSJAJ6RBL2RPR`](https://stellar.expert/explorer/testnet/contract/CBQRX6MMPKQSMIPJA27UO7D2CFYBXKMTD2J7XF6O2SUKSJAJ6RBL2RPR). The frontend and backend are built and tested
but not hosted yet, so there is no live app URL.

## Run locally

```sh
pnpm install
pnpm dev        # local preview with hot reload
pnpm build      # static output in dist/, internal links validated
pnpm preview    # serve the built site
```

Node v24.22.1 and pnpm 10.28.0. Astro 7.5.1, Starlight 0.43.3,
TypeScript 7.0.2. The build fails on a broken internal link
(`starlight-links-validator`), and CI runs the same build on every
push and pull request.

## The repos

- `checkersmate-contract` — the Soroban contract.
- `checkersmate-frontend` — the web app and typed SDK.
- `checkersmate-backend` — indexer, API and bot engine.
- `checkersmate-docs` — this repo.

## Contributing

See CONTRIBUTING.md. Security reports: see SECURITY.md.
