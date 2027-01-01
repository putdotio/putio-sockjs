# Contributing

## Setup

```bash
pnpm install
```

This also sets up the commit hook, which formats and lints staged files.

## Checks

```bash
pnpm exec vp run verify
pnpm exec vp run test:consumer
```

## Browser Lifecycle Smoke

```bash
pnpm exec playwright install chromium
pnpm exec vp run test:browser
```

Run it when connection lifecycle, backoff, or reconnect ordering changes. CI
does not run it.

## Live Handshake Smoke

```bash
pnpm exec vp run test:integration
```

Connects to the live put.io socket endpoint, so the default gate skips it.

## Pull Requests

Run `pnpm exec vp run verify`, list any targeted smoke checks in the pull
request template, and follow the [rules](./AGENTS.md#rules) for the public
surface.
