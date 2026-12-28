# Habit Tracker

A daily habit tracker for iPhone and Android, built with Expo (React Native) and TypeScript.
Habits are stored only on the phone.

## Run it on your phone

1. Install **Expo Go** from the App Store or Google Play.
2. Put your phone and computer on the same Wi-Fi.
3. Run `npm install` once, then `npm start`.
4. Scan the QR code: with the Camera app on iPhone, or inside Expo Go on Android.

If the phone can't connect, run `npx expo start --tunnel`. Press `w` in the terminal for a browser preview.

## Code

- `src/app/`: the Today, Notes and Summary tabs (Expo Router)
- `src/AppData.tsx`: shared habits and notes, and the ways to change them
- `src/habits.ts`: dates, streaks, ordering and data validation
- `src/summary.ts`: weekly results and what to work on (weeks run Monday to Sunday)
- `src/usePersisted.ts`: loading from and saving to the phone
- `src/components/`: habit card, forms and the drag-to-reorder list
- `src/theme.ts`: colors and icons

## Checks

`npm test`, `npm run typecheck`, `npm run lint`
