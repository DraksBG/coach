# Coach

A personal AI training coach for iPhone and the web: Garmin data in, a plan that adapts to how you actually perform, and a coach you can talk to, across running, cycling, swimming and strength.

- [Setup and deployment](docs/setup.md)
- [Architecture](docs/architecture.md)
- [Code conventions](docs/conventions.md)
- [Design](docs/design.md)
- [Shortcuts](docs/shortcuts.md)

## Run it

```
npm install
cp .env.example .env    # your Supabase project URL and publishable key
npm run web
```

`npm run ios` starts it for the iPhone simulator or the Expo Go app.

## Check it

```
npm run check
```

Runs the type-check, the linter and the tests.

```
npm run e2e
```

Builds the app with the demo athlete and runs the browser tests on a phone-sized and a desktop-sized screen. The first run needs `npx playwright install chromium`.

## Licence

MIT. See [LICENSE](LICENSE).
