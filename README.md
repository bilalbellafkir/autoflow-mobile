# ⚡ Autoflow Mobile

React Native companion app for [Autoflow](https://github.com/bilalbellafkir/autoflow) — monitor workflows, trigger job runs, and get push notifications when jobs complete or fail.

Built with Expo and Expo Router. Connects to the Autoflow REST API over your local network or any deployed instance.

---

## Features

- **Dashboard** — live stats (success rate, runs today, active workflows) with auto-refresh
- **Workflows** — browse all workflows, pause/activate, and trigger runs directly from your phone
- **Job runs** — real-time job list with status polling, step-by-step results, and error details
- **Push notifications** — get notified the moment a job completes or fails
- **Configurable API URL** — point the app at any running Autoflow instance via the settings screen

---

## Tech stack

| | |
|---|---|
| Framework | React Native + Expo SDK 51 |
| Navigation | Expo Router (file-based) |
| Storage | Expo SecureStore (API URL) |
| Notifications | Expo Notifications |
| Language | TypeScript (strict) |

---

## Getting started

**Prerequisites:** Node.js 20+, Expo Go on your phone (or an iOS/Android simulator)

```bash
git clone https://github.com/bilalbellafkir/autoflow-mobile.git
cd autoflow-mobile
npm install
npx expo start
```

Scan the QR code with Expo Go. In the app, go to **Dashboard → API settings** and enter the URL of your running Autoflow API (e.g. `http://192.168.1.x:4000`).

---

## Project structure

```
autoflow-mobile/
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx        # Dashboard tab
│   │   ├── workflows.tsx    # Workflows tab
│   │   └── jobs.tsx         # Job runs tab
│   ├── workflow/[id].tsx    # Workflow detail + trigger
│   ├── job/[id].tsx         # Job detail + step results
│   ├── settings.tsx         # API URL config
│   └── _layout.tsx          # Root navigator
├── src/
│   ├── components/          # Badge, Card, Button, StepRow…
│   ├── hooks/               # useFetch (with polling)
│   ├── lib/                 # API client, theme, notifications
│   └── types/               # Shared TypeScript types
```

---

## Connecting to the API

The app stores the API URL securely using Expo SecureStore. Default is `http://localhost:4000`.

For a real device on the same network, use your machine's local IP:
```
http://192.168.x.x:4000
```

For a deployed instance:
```
https://your-api.com
```

---

## Related

- [autoflow](https://github.com/bilalbellafkir/autoflow) — the full stack web platform this app connects to

---

## License

MIT
