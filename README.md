# Milliondolor

Mise is a recipe manager for collecting recipes, saving favorites, and building a shopping list. The web app and iOS/Android app share recipe types and starter content.

## Run the apps

```bash
npm install
npm run web
```

For the iOS and Android app:

```bash
npm run mobile
```

The first version stores recipes, favorites, and shopping list items on the device. There is no account or sync service yet.

## Project layout

```text
apps/web/       Responsive browser app (Vite + React)
apps/mobile/    iOS and Android app (Expo + React Native)
packages/shared/Shared recipe models and starter recipes
docs/ios/       App Store review project guidance
docs/android/   Google Play policy project guidance
```

See the platform checklists before adding store-specific features or preparing a release.
