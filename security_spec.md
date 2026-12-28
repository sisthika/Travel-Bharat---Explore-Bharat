# TravelBharat Security Specification

## Collections & Access Rules

1. `/users/{userId}/favorites/{favId}` — **Owner-only** (`isOwner(userId)`).
   - Stores saved states, landmarks, and travel stories.
   - No cross-user read, list, create, update, or delete allowed.
2. `/users/{userId}/itineraries/{itineraryId}` — **Owner-only** (`isOwner(userId)`).
   - Stores multi-day personal travel itineraries with bounded day arrays (`<= 21`).
   - Immutable `createdAt`; `updatedAt` validated against `request.time`.
3. `/users/{userId}/recentViews/{regionSlug}` — **Owner-only** (`isOwner(userId)`).
   - Stores synced recently viewed regions across devices.
4. `/communityNotes/{noteId}` — **Public read (non-PII only), Authenticated write by owner**.
   - Strictly excludes `email`, phone, or any private account data via `keys().hasOnly(...)`.
   - Create requires `isSignedIn() && hasVerifiedEmail() && request.resource.data.authorUid == request.auth.uid`.
   - Update allows only the author to edit `tipType`, `title`, and `body` (`authorUid`, `regionSlug`, `regionName`, `createdAt` immutable).
   - Delete allows the author or the designated admin (`sisthikaamoorthi@gmail.com`).

## Default Deny
All other paths are denied via `match /{document=**} { allow read, write: if false; }`.

## Identity & Spoofing Defense
- `authorUid` is enforced equal to `request.auth.uid` on create and immutable on update.
- Document IDs are checked against `^[a-zA-Z0-9_-]{1,128}$`.
- All timestamps use server time (`request.time`).
