# Attendance System

This is an attendance management system built with Next.js, React, and Firebase.

## Features

- User authentication (Sign up, Login)
- Role-based dashboards (Admin, Teacher, Attendance Monitor, Class Delegate)
- Admin functionalities:
  - User management
  - School management
  - Department management
  - Course management
- Teacher functionalities:
  - Record attendance
  - View course attendance
- Attendance Monitor functionalities:
  - View overall attendance
- Class Delegate functionalities:
  - View class attendance

## Setup

### 1. Environment Variables

Create a `.env.local` file in the root of your project and add your Firebase configuration:

\`\`\`
NEXT_PUBLIC_FIREBASE_API_KEY="YOUR_FIREBASE_API_KEY"
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="YOUR_FIREBASE_AUTH_DOMAIN"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="YOUR_FIREBASE_PROJECT_ID"
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="YOUR_FIREBASE_STORAGE_BUCKET"
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="YOUR_FIREBASE_MESSAGING_SENDER_ID"
NEXT_PUBLIC_FIREBASE_APP_ID="YOUR_FIREBASE_APP_ID"
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID="YOUR_FIREBASE_MEASUREMENT_ID"
NEXT_PUBLIC_FIREBASE_DATABASE_URL="YOUR_FIREBASE_DATABASE_URL" # Only if using Realtime Database

# Firebase Admin SDK Configuration (Server-side only)
# IMPORTANT: Replace newlines (\n) with \\n if pasting directly into a single line
FIREBASE_SERVICE_ACCOUNT_KEY='{"type": "service_account", "project_id": "...", "private_key_id": "...", "private_key": "-----BEGIN PRIVATE KEY-----\\nYOUR_PRIVATE_KEY_HERE\\n-----END PRIVATE KEY-----\\n", "client_email": "...", "client_id": "...", "auth_uri": "...", "token_uri": "...", "auth_provider_x509_cert_url": "...", "client_x509_cert_url": "...", "universe_domain": "..."}'
\`\`\`

### 2. Install Dependencies

\`\`\`bash
npm install
# or
yarn install
\`\`\`

### 3. Run the Development Server

\`\`\`bash
npm run dev
# or
yarn dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Firebase Setup

Ensure you have a Firebase project set up with:
- **Authentication**: Email/Password enabled.
- **Firestore Database**: In Native mode.
- **Storage**: Enabled for file uploads (e.g., profile pictures).
- **Firebase Admin SDK**: Configured for server-side operations using the `FIREBASE_SERVICE_ACCOUNT_KEY`.

### Firestore Rules

Make sure your `firestore.rules` are configured to allow read/write access based on your application's needs. A basic example is provided in `firestore.rules`.

### Storage Rules

Configure your `storage.rules` for secure file uploads. A basic example is provided in `storage.rules`.

## Project Structure

- `app/`: Next.js App Router pages and layouts.
- `components/`: Reusable React components, including Shadcn UI components.
- `lib/`: Utility functions and Firebase client/admin SDK configurations.
- `types/`: TypeScript type definitions.
- `public/`: Static assets.
- `styles/`: Global CSS.
- `hooks/`: Custom React hooks.
\`\`\`
