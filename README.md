# ECAL Security Stress Tester (the second-site repo)

A minimal React app (React 18 and Vite, nothing else): the second-site half of the Uniwidget postMessage security tester. The client repo (`https://github.com/JackHappyWriter/ECAL-Client-Security`) is the page that embeds the widget; this repo is the second site — a frame it does not control, a page that opens it, and a page that frames it — on a different origin, which the tests need.

## Run it locally

```bash
yarn install
yarn dev          # http://localhost:5202
```

`public/sites.local.json` (git-ignored) holds the localhost addresses of the two dev servers. No API key here: this app never needs one.

## Publish it on GitHub Pages

Same as the client repo: relative paths and hash routes, so it runs from any address.

1. Settings > Pages > Source: **GitHub Actions** (once).
2. Push to `main`.
3. Open `https://<owner>.github.io/<repo>/`.

Update `public/sites.json` in **both** repos with the two real addresses once each is live.

## Two origins

This repo and the client repo must be on different origins for the tests to mean anything. They already are: this one is under `jopi-ardona`, the client is under `JackHappyWriter`.

## Safety

This app only posts messages to pages of this tester (the client repo above). Production checks are read only: never press **Next** on a registration form in the client's pages (it creates a subscriber).
