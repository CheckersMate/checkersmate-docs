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

- Introduction: what CheckersMate is, the problem it solves, how a
  match works step by step.
- Protocol mechanics: match lifecycle and state machine, ELO model
  with worked numbers, rating brackets and stake caps (stakes
  1–10 USDC), time controls, the eight variants and their first-move
  rules.
- Smart contract reference: every public function, parameters, return
  types, who can call it, and the events the indexer subscribes to.
- End-user guides: playing a rated P2P match, playing free bot games,
  reading your rating and history.
- Developer guide: local setup, environment variables, SDK reference,
  API reference.
- Contributing guide.

## The repos

- `checkersmate-contract` — the Soroban contract.
- `checkersmate-frontend` — the web app and typed SDK.
- `checkersmate-backend` — indexer, API and bot engine.
- `checkersmate-docs` — this repo.

## Contributing

See CONTRIBUTING.md. Security reports: see SECURITY.md.
