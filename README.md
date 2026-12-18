# Joineazy Dashboard

A role-based assignment dashboard for administrators and students, built with React, TypeScript, and Vite.

## Setup

### Requirements

- Node.js and npm

### Install and run

From the project directory:

```bash
npm install
npm run dev
```

Vite prints the local development URL after the server starts.

### Other commands

```bash
npm run build    # Type-check and create a production build in dist/
npm run preview  # Serve the production build locally
npm run lint     # Run ESLint
```

### Demo accounts

The app initializes local demo data on first launch. Log in using one of these email addresses; no password is currently required:

- Admin: `admin1@gmail.com`, `admin2@gmail.com`
- Student: `student1@gmail.com` through `student5@gmail.com`

The app stores users, assignments, submissions, and the current user in browser local storage.

## Folder structure

```text
src/
├── assets/                 # Static images and icons
├── components/
│   ├── assignments/        # Assignment forms, tables, and submission dialog
│   ├── common/             # Shared dashboard UI components
│   └── layout/             # Dashboard shell, header, and sidebar
├── config/                 # Ant Design theme configuration
├── context/                # Shared application state and provider
├── data/                   # Seed/demo data
├── hooks/                  # Shared React hooks
├── pages/
│   ├── Admin/              # Admin dashboard, assignments, and students
│   ├── Login/              # Email-based demo login
│   └── Student/            # Student dashboard and assignments
├── routes/                 # Role-based route guard
├── services/               # Local storage persistence
├── types/                  # User, assignment, and submission types
└── utils/                  # Assignment and progress helpers
```

## Component architecture

- **Application bootstrap:** `src/main.tsx` sets up the Ant Design theme, browser router, and application provider.
- **Routing:** `src/App.tsx` declares routes. `src/routes/AppRoutes.tsx` protects authenticated routes and restricts admin and student sections by role.
- **Shared state:** `src/context/AppProvider.tsx` exposes users, assignments, submissions, and application actions through `useApp`.
- **Persistence:** `src/services/storage.service.ts` initializes seeded data and reads/writes app data in local storage.
- **Pages:** Admin pages manage assignments, view completion, and list students. Student pages show progress and assignments. The login page looks up a registered user by email and redirects according to role.
- **Reusable UI:** `src/components/` contains the dashboard layout and shared assignment and statistic components.

## Key design decisions

- **Role-based experience:** Admin and student screens are separate, with route guards enforcing the role boundary.
- **Local demo persistence:** Local storage keeps changes between browser sessions without requiring a backend.
- **Typed domain models:** TypeScript types define users, assignments, and submissions to keep page and state contracts consistent.
- **Ant Design with utility styling:** Ant Design provides forms, tables, and layout primitives; Tailwind utilities and `src/index.css` provide app-specific styling.
- **Data visualizations:** Recharts is used for assignment completion summaries.
- **Demo authentication only:** Email matching identifies a seeded account but is not secure authentication. A production deployment should use a backend identity provider and proper credential/session handling.
