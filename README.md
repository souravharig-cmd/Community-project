# GreenConnect — Community Renewable Energy Awareness & Management Portal

GreenConnect is a web application built with React, Vite, Recharts, and Firebase to help households, students, apartment residents, and communities understand their electricity usage, explore renewable energy, estimate rooftop solar feasibility, learn about official government schemes, and participate in sustainability challenges.

---

## Key Features

1. **Homepage** — Clean nature-inspired landing page with workflow overview, renewable energy cards, and direct calls to action.
2. **Renewable Energy Learning Hub (`/explore`)** — Interactive exploration of Solar, Wind, Biogas & Biomass, and Hydropower, Renewable vs. Non-Renewable comparison table, conservation tips, and an interactive 5-question knowledge quiz with instant feedback.
3. **Household Electricity Calculator (`/calculator`)** — Pre-loaded sample appliances, preset selector, add/edit/remove validation, daily & monthly kWh calculation (`Units = (Wattage × Quantity × Hours) / 1000`), estimated monthly cost, top consumers, Recharts bar/pie charts, and tailored energy-saving suggestions.
4. **Solar Potential & Savings Estimator (`/solar`)** — Calculates indicative system capacity, monthly generation, cost, monthly savings, and approximate payback period using transparent, user-configurable assumptions and a preliminary estimate disclaimer.
5. **Government Schemes (`/schemes`)** — Verified details for PM Surya Ghar: Muft Bijli Yojana, PM-KUSUM, and the National Bioenergy Programme with direct links to `https://pmsuryaghar.gov.in/` and `https://mnre.gov.in/`.
6. **Personal Energy Dashboard (`/dashboard`)** — Protected user dashboard showing saved energy & solar assessments, appliance breakdown chart, personalized tips, assessment history, and helpful empty state.
7. **Community Participation (`/community`)** — Energy-saving challenges with step checklists, green pledges, green points, user-reported participation metrics, and feedback submission.
8. **Admin Dashboard (`/admin`)** — Role-protected portal to view registered users, create/delete challenges, edit awareness & scheme summaries, and review feedback.
9. **Separate Admin Portal (`/admin/login`, `/admin/register`)** — Dedicated administrator sign-in and account-request experience with a distinct console layout. New registrations remain regular users until an authorized operator grants the admin role in Firebase Console.

---

## Running Locally

```bash
npm install --legacy-peer-deps
npm run test:calc
npm run dev
```

### Demo Mode vs. Live Firebase Mode
- **Demo Mode (Default when `.env` is absent or contains placeholder values):**
  A clear status banner at the top of the site informs you that Demo Mode is active and data is saved locally in your browser (`localStorage`), not to a cloud database. Quick Demo User and Demo Admin login buttons are available on `/login`.
- **Live Firebase Mode:**
  When valid Firebase Web App credentials are set in `.env`, GreenConnect switches automatically to Firebase Authentication and Cloud Firestore.

---

## Firebase Setup Instructions

1. Go to [Firebase Console](https://console.firebase.google.com/) and create a project (e.g., `greenconnect-portal`).
2. **Authentication:** Enable **Email/Password** sign-in under *Build → Authentication → Sign-in method*.
3. **Cloud Firestore:** Create a Firestore database under *Build → Firestore Database*.
4. **Web App Credentials:** Under *Project Settings → Your apps → Web*, register a web app and copy the config values into `.env` (see `.env.example`):
   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```
5. **Create an Admin User:** Register through `/admin/register` (or the regular registration form), then open Firestore Console → `users/{your-uid}` and change `role` from `"user"` to `"admin"`. Admin registration does not grant privileges automatically. (Firestore security rules prevent users from elevating their own role from the client.)

---

## Firestore Database Structure

- `users/{userId}` — `{ uid, name, email, role ('user' | 'admin'), householdType, city, createdAt }`
  - `users/{userId}/appliances/current` — `{ appliances, tariffPerUnit, updatedAt }`
  - `users/{userId}/energyAssessments/{assessmentId}` — Saved household calculation summaries
  - `users/{userId}/solarAssessments/{assessmentId}` — Saved rooftop solar estimates
  - `users/{userId}/challengeProgress/{challengeId}` — `{ joined, completedSteps, completed, pointsEarned }`
- `challenges/{challengeId}` — Community challenges & participant counts
- `communityActions/{actionId}` — User-reported green pledges
- `awarenessContent/{sourceId}` — Editable renewable energy educational entries
- `governmentSchemes/{schemeId}` — Editable scheme entries
- `feedback/{feedbackId}` — Community feedback submitted by users

---

## Deploying to Firebase Hosting

1. Install Firebase CLI (if not already installed):
   ```bash
   npm install -g firebase-tools
   ```
2. Log in and select your Firebase project (update `.firebaserc` with your project ID):
   ```bash
   firebase login
   firebase use --add
   ```
3. Build the production bundle and deploy Hosting + Firestore rules/indexes:
   ```bash
   npm run build
   firebase deploy
   ```
