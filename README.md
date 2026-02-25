# Focusum Mobile (React Native)

Mobile companion app for the Focusum productivity platform. Built with Expo, TypeScript, React Navigation, and React Query. The app connects to the existing Focusum backend (`backend/`) to provide habit tracking, task planning, and a Pomodoro timer.

## Requirements

- Node.js 18+
- Expo CLI (`npm install -g expo`)
- Backend API running locally (see `../backend/README.md` if available)

## Environment

Copy the example file and update the API base URL:

```bash
cp .env.example .env
```

| Variable | Description |
| --- | --- |
| `EXPO_PUBLIC_API_URL` | Base URL of the backend (e.g., `http://localhost:4000/api`). |

Expo makes `EXPO_PUBLIC_` variables automatically available to the app at build time.

## Scripts

| Command | Description |
| --- | --- |
| `npm run start` | Start Expo dev server. |
| `npm run android` | Launch on Android emulator/device. |
| `npm run ios` | Launch on iOS simulator/device. |
| `npm run web` | Run web preview. |
| `npm run lint` | Run ESLint. |
| `npm run typecheck` | Run TypeScript in no-emit mode. |
| `npm run test` | Run unit tests with Jest + Testing Library. |

## Project Structure

```
mobile/
  src/
    api/         // Axios client, request helpers, response typings
    components/  // Reusable UI primitives
    hooks/       // Custom hooks (auth, forms, polling)
    navigation/  // React Navigation stacks & tabs
    providers/   // App-wide contexts (AuthProvider, QueryProvider)
    screens/     // Feature screens for Auth, Habits, Tasks, Pomodoro, Settings
    theme/       // Colors, typography, spacing tokens
    types/       // Shared TypeScript types matching backend contracts
    utils/       // Formatters, validators, timer helpers
```

## Backend Integration Checklist

- Mirror auth payloads from `backend/src/controllers/auth.controller.js`.
- Honor validation rules for habits/tasks described in backend controllers/services.
- Include the `Authorization: Bearer <token>` header for protected routes.
- Handle refresh tokens by calling `/auth/refresh` before retrying failed 401s.
- Surface rate-limit errors based on responses from `backend/src/middlewares/rate-limit.middleware.js`.

## Testing Notes

- Unit tests live in `src/**/__tests__`.
- Use `@testing-library/react-native` for screen/component tests.
- Use environment variables + mock server (e.g., MSW) for integration tests later.
