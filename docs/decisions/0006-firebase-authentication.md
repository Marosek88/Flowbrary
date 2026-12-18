# 0006 - Firebase Authentication for sign-in

- **Date:** 2026-12-18
- **Status:** accepted
- **Jira:** FLO-14

## Context
Every book, note and photo has to belong to a person, so the app needs accounts (Foundation epic, FLO-14). The
sign-in methods wanted are Google, Apple and email with a password. Apple requires Sign in with Apple in an iOS
app that offers other third-party sign-ins. The backend is AWS (ADR 0005).

## Decision
- **Firebase Authentication** for Google, Apple and email/password sign-in.
- The app sends the Firebase ID token with each request; the AWS Lambdas verify it and use the Firebase user id as
  the owner of the data.

## Alternatives considered
- **Amazon Cognito** - keeps everything in AWS and supports all three methods, but setting up Google and Apple
  through it is fiddlier, with more configuration and harder docs. It remains the fallback if a second vendor
  becomes a problem.
- **Other hosted auth services** - also a second vendor, without the existing experience: Marek has set up
  Firebase Authentication before, on another project, and was happy with it.

## Consequences
- A second vendor next to AWS, and a second place to look when sign-in breaks.
- The Lambdas need token verification (Firebase's public keys, or the Admin SDK); it should be written once and
  shared, and is a small, common piece of work.
- Sign in with Apple needs an Apple Developer account and its keys set up in Firebase.
- Native Google and Apple sign-in in Expo likely needs a development build rather than Expo Go; confirm against the
  current Expo docs when the story starts.
