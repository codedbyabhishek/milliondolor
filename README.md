# Milliondolor

Starter repository for a product with a web app and a cross-platform mobile app.

## Project layout

```text
apps/
  web/       Web application
  mobile/    Cross-platform mobile application
packages/
  shared/    Shared types, utilities, and business logic
```

## Suggested next steps

1. Choose the web framework (for example, Next.js or Vite + React).
2. Choose the mobile framework (for example, Expo / React Native or Flutter).
3. Keep reusable code in `packages/shared` so both apps use the same domain models and validation.
4. Add CI and deployment configuration once the first app is running.

## Git workflow

Use short-lived feature branches and open pull requests into `main`:

```bash
git switch -c feature/your-feature
git add .
git commit -m "Add your feature"
```
