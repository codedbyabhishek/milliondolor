# iOS App Review checklist

This is the project’s working reference for iOS App Store review. It summarizes the pasted Apple App Review Guidelines, which say they were last updated October 16, 2026. Apple’s guidelines can change. Check Apple’s current documentation for the exact rule that applies to a feature and again before submission.

## Product and safety

- Give the iOS app meaningful, lasting functionality. A thin wrapper around the website, marketing pages, or a collection of links may not meet Apple’s minimum functionality bar.
- Keep the app’s purpose and behavior clear to users and reviewers. Avoid hidden features, misleading claims, impersonation, copied branding, and content or behavior that could put people at risk.
- If people create or share content, provide content filtering, reporting with timely follow-up, user blocking, and a published support contact. Keep moderation practices active after launch.
- If the app is intended for children or may expose children’s data, decide the age category and privacy approach before choosing analytics, ads, social features, or data collection.

## Privacy and account access

- Publish an accessible privacy policy in the app and App Store Connect. Explain collected data, collection methods, purposes, third-party sharing (including SDKs and AI services), retention, deletion, and how consent can be withdrawn.
- Collect only what a feature needs. Explain permission requests in clear purpose strings, ask at the point of need, respect a refusal, and offer a reasonable alternative when possible.
- Obtain explicit permission before sharing personal data with third parties or tracking users. Use Apple’s required system consent flow for tracking when applicable. Do not make unrelated app functionality conditional on optional permissions or notifications.
- Do not require an account unless account features are central to the app. If users can create an account, let them request account deletion from within the app.
- If a third-party or social login establishes the app’s primary account, review the equivalent privacy-preserving login requirement in guideline 4.8 and its exceptions. Support revoking social credentials where applicable.
- Treat health, location, children’s, contacts, photos, camera, microphone, and other sensitive data as feature-specific review items. Use the least access needed and disclose what the app does with the data.

## Payments and subscriptions

- Classify every purchase before implementation. Digital content, features, and subscriptions generally require Apple In-App Purchase unless a specific guideline exception or entitlement applies. Physical goods and services consumed outside the app use other payment methods.
- For a cross-platform service, review the multiplatform-services rule and any relevant storefront-specific conditions before deciding how users access purchases made elsewhere.
- Describe subscription benefits, price, renewal period, and cancellation clearly before purchase. Deliver ongoing value, keep subscriptions usable across supported user devices, and provide a straightforward way to manage them.
- Make purchases complete, visible, and functional for review. Explain non-obvious purchase paths and review access in App Review notes.
- Do not pressure users into purchases, misrepresent a price or trial, or make a purchase unlock unrelated to its stated value.

## Build quality and platform behavior

- Submit a complete, stable build with accurate metadata, working links, and no placeholders. Keep backend services available during review.
- Provide an active demo account or a full-featured demo mode when review requires sign-in. Include any required setup details and explain non-obvious workflows in App Review notes.
- Use public APIs for their intended purposes, support the currently shipping iOS version, and make the app work on IPv6-only networks.
- Use background modes only for their intended purpose. Do not download or execute code that changes app functionality after review, or use unrelated background activity that drains battery or strains the device.
- Request recording or capture permissions with explicit consent and a clear indication when recording, logging, or capturing user activity.
- Keep the app’s native interactions, accessibility, and device behavior coherent with the iOS experience. Do not require unrelated system setting changes or make push notifications mandatory for core use.

## Store listing and review handoff

- Ensure the app name, description, screenshots, previews, age rating, privacy details, and purchase descriptions match the actual app. Use screenshots that show the app in use and only assets you have rights to use.
- Describe new or unusual features specifically in App Review notes. Point reviewers to the right screen and provide safe test data, credentials, and any setup steps.
- Check the relevant Apple rules for special features such as UGC, AI, regulated services, gambling, VPN, MDM, external purchase links, or alternative login before building or submitting them.
- Keep an issue-specific record of guideline decisions when a feature involves an exception, entitlement, legal requirement, or region-specific rule.

## Before an App Store submission

- Review the current Apple App Review Guidelines and documentation for every feature with a specific rule.
- Confirm privacy policy and App Store privacy disclosures match actual app and SDK behavior.
- Confirm account deletion, permission refusal paths, purchase flows, subscription details, moderation/reporting, and support contact are present where relevant.
- Confirm backend access, demo mode or account, test data, and reviewer instructions are ready.
- Confirm metadata is accurate and the submitted build is complete and usable on supported devices.
