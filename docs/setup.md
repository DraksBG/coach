# Setup and deployment

## What runs where

| Part      | Where                                                                                                                             |
| --------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Database  | Supabase project `training-coach`; migrations in `supabase/migrations`                                                            |
| Functions | `garmin-sync` and `coach` on Supabase; secrets `GARMIN_PERSONAL_API_KEY`, `ANTHROPIC_API_KEY` and, optional, `RUNNA_CALENDAR_URL` |
| Web       | `https://daktheadev-training-coach.expo.app`, redeployed on every push to `main` (`docs/architecture.md`)                         |
| iPhone    | Built in Expo's cloud from this repository, installed through TestFlight                                                          |

The Supabase Site URL is the web address, so the link in the account confirmation email opens the app.

## iPhone app

An Apple Developer Program membership is required. The first build is started by you on your Mac, because Apple's sign-in creates the signing certificate:

1. `git clone https://github.com/DraksBG/training-coach.git && cd training-coach && npm install`
2. `npx eas-cli@latest login`
3. `npx eas-cli@latest build -p ios --profile production --auto-submit` asks you to sign in to Apple, builds in Expo's cloud and uploads the build to App Store Connect.
4. In App Store Connect, open the app, then TestFlight, add your Apple ID as an internal tester and install from the TestFlight app. Internal testing needs no App Store review.

Until then the web app can be put on the home screen from Safari (Share, then Add to Home Screen).

The bundle identifier is `bg.trainingcoach.app` (`app.json`). The icon is `assets/icon.png`, drawn in `assets/icon.svg`. A TestFlight build expires after 90 days; a new one is built with the same command.

## Updates without a new build

The iPhone app carries `expo-updates`. `.eas/workflows/update.yml` publishes every push to `main` to the `production` channel, and an installed build picks the update up when it is opened: it downloads on one launch and shows on the next.

An update reaches only builds with the same app version (`runtimeVersion` follows `version` in `app.json`). A change to native code, such as a new Expo module, a new permission or a new icon, needs a new build: raise `version`, then run the build command above.

## Runna sessions

In the Runna app, connect a calendar and copy the calendar link it gives (it starts with `webcal://` or `https://`). On the Supabase page for Edge Function secrets, add a secret named `RUNNA_CALENDAR_URL` with that link as its value. From the next sync the Runna sessions of the coming 8 weeks appear in the plan, marked as from Runna, and the coach plans around them. Remove the secret to stop. The link is a secret: anyone holding it can read the plan, so it never goes in this repository or in a chat.

## Schedules

`select jobname, schedule from cron.job` lists them: `garmin-sync` every half hour, `coach-daily` through the morning until last night's data has arrived, `coach-weekly` on Sunday at 17:00 UTC. Two more: `coach-debrief` at minutes 7 and 37, only when a recent session has no debrief, and `coach-evening` at 17:30 UTC, which sends a message only before a key session or a race.
