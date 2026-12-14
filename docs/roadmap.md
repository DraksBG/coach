# Roadmap

Ideas agreed as worth building. An item moves to the shipped list, and its description to `docs/architecture.md`, when it ships.

## Still open

1. Notifications: morning review ready, a proposal waiting, a session missed. Needs push set up with Apple and a new iPhone build.
2. Hands-free voice on iPhone: talk to the coach and hear the answer. Listening to a reply works now; speaking to it needs a new build with microphone access.
3. Bulgarian interface with a language switch.
4. Interval breakdown per repetition with heart rate. Garmin gives this kind of key only the totals per part (work, recovery), without heart rate, so the review shows those.
5. Planned load against actual in the training block view.
6. Saved strength session templates.
7. Strava: not connected. Its API agreement forbids using API data in AI models or similar applications, and the coach is one. Garmin already supplies the same sessions. Revisit only for parts that never reach the coach.

## Shipped from this list

Training block in phases, Runna sessions from the calendar link (waiting for the link, `docs/setup.md`), race splits and the taper question, plan adherence, running efficiency, parts of a session, comparing with a similar session, recovery alerts, strength progress, time off for injury and illness, the coach's notes screen, weather for a planned session.

## Shipped on 13 November 2026, from the comparison with similar apps

All twenty: sleep coach, Body Battery and stress, habit journal, illness signs, travel mode, running form, running power, best efforts by season, grade-adjusted pace, fitness forecast, month and year report, charts in the chat, automatic debrief, evening check-in, availability, season planner with priorities, fueling plan, gear, muscle load, running form check from photos or a video.

Limits worth knowing:

- The pace curve is by distance (1 km to marathon), because Garmin gives best splits per distance, not per duration.
- The fitness forecast reaches as far as the plan does, not to a race months away.
- Muscle load is a list and a chart by muscle group, read from exercise names, not a body drawing.
- The running form check works in the web app. On the iPhone it needs a file picker, which comes with the next native build.
- Travel uses the trips you enter. Garmin's own jet lag reading has been empty for this account.
- Check-ins arrive in the chat and on Today. As phone notifications they depend on the open item below.

## From Runna

Shipped with the Runna pass: training paces from a current 5 km time, race predictions, training preferences, time off and "not at 100%", moving or skipping a session, accepting all proposals, a briefing before a session, a session on demand, and goals for returning, recovering and maintaining.

Not taken over: sending workouts to the watch (Garmin does not accept them from this kind of key), in-app GPS recording, the race finder, the community, video-led strength and Pilates classes.
