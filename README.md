# Joineazy – Student, Group & Assignment Management Dashboard

Joineazy is a responsive student and professor dashboard designed to simplify course management, assignment distribution, group collaboration, and submission tracking.

The application provides separate role-based experiences for **Students** and **Professors**, allowing professors to manage courses and assignments while students can access coursework, collaborate through groups, and acknowledge assignment submissions.

---

## 🚀 Live Demo

| Resource | Link |
|---|---|
| Live Application | https://joineazy-dashboard-sage.vercel.app |
| GitHub Repository | https://github.com/sanketcoder04/Joineazy_Dashboard |

---

## ✨ Features

### 1. Authentication & Role-Based Access

- Login and registration forms with input validation.
- Users can register as either a Student or Professor.
- Role-based redirection to the appropriate dashboard.
- Simulated JWT-style session management using localStorage.
- Protected application routes.
- Logout functionality clears the active session.

### 2. Professor Dashboard

- Overview of courses taught by the professor.
- Course cards with relevant course information.
- Navigate directly to a course's assignment management page.
- Manage assignments associated with individual courses.

### 3. Assignment Management

Professors can:

- Create, view, edit, and delete assignments.
- Associate assignments with specific courses.
- Add assignment titles and descriptions.
- Set deadlines with both date and time.
- Attach OneDrive links for external submissions.
- Select Individual or Group submission types.
- Assign work to all students or selected students.

### 4. Assignment Tracking

- Track submitted and pending assignments.
- View submission progress using progress indicators.
- See completion statistics.
- Drill down into submission details.
- Identify students or groups who have and have not acknowledged their submissions.
- Filter assignments based on relevant criteria.

### 5. Student Dashboard

- View enrolled courses.
- Navigate to individual course assignment pages.
- Access assignment descriptions and deadlines.
- Open external OneDrive submission links.
- Check submission type and acknowledgement status.
- Track overall assignment progress.

### 6. Individual Assignment Submission

- Students can acknowledge their own submissions.
- Two-step acknowledgement process:
  1. Select "Yes, I have submitted".
  2. Confirm the submission through the confirmation dialog.
- Submission acknowledgement timestamps are recorded.
- Students can view their acknowledgement status.

### 7. Group Management

- Students can create groups within a course.
- The student creating a group automatically becomes its leader.
- Students can join existing groups.
- Group members and group leaders are displayed.
- Group membership is associated with the relevant course.

### 8. Group Assignment Submission

- Only the group leader can acknowledge a group assignment.
- Once acknowledged, the submission status is visible to all group members.
- The acknowledgement displays the leader's name and submission date and time.
- Students who are not part of a group are prompted to create or join one before proceeding.

### 9. UI/UX & Responsiveness

- Responsive layouts for desktop, tablet, and mobile devices.
- Consistent application theme and reusable UI components.
- Progress indicators and status badges.
- Overdue assignment highlighting.
- Toast notifications and confirmation dialogs.
- Empty states and interactive hover effects.
- Smooth navigation and role-specific workflows.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React 19 | Component-based frontend development |
| TypeScript | Static typing and maintainable code |
| Vite | Development server and build tooling |
| Ant Design | UI components, forms, tables, and modals |
| Tailwind CSS | Utility-first styling and responsive layouts |
| React Router | Application routing and navigation |
| Context API | Shared application state management |
| localStorage | Persistent application and session data |
| Day.js | Date and time handling |
| Recharts | Data visualization |
| Lucide React | Icons |

---

## 📁 Project Structure

The application is organized into reusable components, pages, context providers, hooks, services, and shared types.

```text
Joineazy_Dashboard/
│
├── public/
│
├── src/
│   ├── assets/
│   │
│   ├── components/
│   │   ├── assignments/
│   │   ├── layout/
│   │   ├── common/
│   │   └── ...
│   │
│   ├── config/
│   │   └── theme.ts
│   │
│   ├── context/
│   │   ├── AppContext.ts
│   │   └── AppProvider.tsx
│   │
│   ├── hooks/
│   │   ├── assignments/
│   │   ├── groups/
│   │   └── ...
│   │
│   ├── pages/
│   │   ├── Auth/
│   │   ├── Admin/
│   │   ├── Student/
│   │   └── ...
│   │
│   ├── routes/
│   │   └── AppRoutes.tsx
│   │
│   ├── services/
│   │
│   ├── types/
│   │
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
│
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## 🏗️ Component Architecture

The application follows a component-based architecture to keep the UI reusable and application logic organized.

```text
                    React Application
                           |
                           |
                     AppProvider
                           |
                    Shared App State
                           |
                     React Router
                           |
                 Authentication / Routes
                           |
              +------------+------------+
              |                         |
        Professor Flow             Student Flow
              |                         |
       Professor Dashboard        Student Dashboard
              |                         |
       Course Management          Enrolled Courses
              |                         |
       Assignment Management      My Assignments
              |                         |
       Assignment Tracking        Submission Dialog
              |                         |
       Group Tracking             Group Management
              |                         |
              +------------+------------+
                           |
                    Shared Components
                           |
               Forms / Tables / Modals
                           |
                    Storage Services
                           |
                       localStorage
```

### Architecture Decisions

- **Context API:** Centralizes shared application state and makes it accessible across components.
- **Reusable components:** Common UI elements are separated to reduce duplication.
- **Custom hooks:** Application actions and related logic are organized into reusable hooks.
- **TypeScript types:** Shared interfaces and types improve consistency and reduce runtime errors.
- **React Router:** Separates authentication, protected routes, and role-specific navigation.
- **Storage services:** Centralize localStorage operations instead of scattering storage logic throughout the UI.

---

## 🎨 Design Choices

### 1. Consistent Theme

The application uses a consistent purple-based theme with reusable Ant Design theme configuration.

- Primary color: `#8965D5`
- Consistent form controls, buttons, cards, and tables.
- Reusable styling patterns across student and professor dashboards.

### 2. Role-Based User Experience

Students and professors have separate dashboards and navigation flows.

The interface presents only the relevant functionality for each role, helping users complete their tasks without unnecessary navigation.

### 3. Reusable UI Components

The application uses reusable components for forms, tables, dialogs, cards, and other interface elements.

This improves maintainability and keeps the design consistent.

### 4. State Management and Persistence

The Context API manages shared application state, while localStorage provides persistence across page refreshes.

This allows the application to demonstrate its core workflows without requiring a separate backend.

### 5. Responsive Design

The layouts are designed to adapt to different screen sizes using Tailwind CSS and responsive Ant Design components.

---

## ⚙️ Installation & Setup

### Prerequisites

Make sure the following are installed:

- Node.js (recommended: latest LTS version)
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/sanketcoder04/Joineazy_Dashboard.git
```

### 2. Navigate to the Project Directory

```bash
cd Joineazy_Dashboard
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

Vite will start the development server. Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

### 5. Create a Production Build

```bash
npm run build
```

### 6. Preview the Production Build

```bash
npm run preview
```

### 7. Run ESLint

```bash
npm run lint
```

---

## 🔐 Demo Login Credentials

Use the following demo accounts to explore both application roles.

| Role | Email | Password |
|---|---|---|
| Professor | admin1@gmail.com | admin1@gmail.com |
| Student | student1@gmail.com | student1@gmail.com |

You can use the following workflows during the demo:

**Professor**
1. Log in as a professor.
2. View the courses on the dashboard.
3. Open a course and create an assignment.
4. Configure its deadline, OneDrive link, and submission type.
5. Track individual or group acknowledgement progress.

**Student**
1. Log in as a student.
2. View enrolled courses.
3. Open a course's assignments.
4. Acknowledge an individual assignment.
5. Create or join a group.
6. Demonstrate group assignment acknowledgement using the group leader account.

---

## 📸 Screenshots & Demo

### Login

![Login Page](screenshots/login.png)

### Professor Dashboard

![Professor Dashboard](screenshots/professor-dashboard.png)

### Student Dashboard

![Student Dashboard](screenshots/student-dashboard.png)

### Group Assignment Submission

![Group Assignment Submission](screenshots/group-submission.png)

---

## 💾 Data Persistence

The application uses browser localStorage to persist application data and session information.

This implementation supports:

- Maintaining application data across page refreshes.
- Persisting user session information.
- Saving assignment and group-related state.
- Demonstrating workflows without a dedicated backend server.

---

## 🚀 Deployment

The application can be deployed using Vercel.

### Vercel Configuration

| Setting | Value |
|---|---|
| Framework Preset | Vite |
| Install Command | `npm install` |
| Build Command | `npm run build` |
| Output Directory | `dist` |

### Deployment Steps

1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Configure the build settings.
4. Deploy the application.
5. Verify the deployed application and its role-based workflows.

---

## 🔮 Future Improvements

- Backend integration with secure authentication.
- Database-backed users, courses, assignments, and groups.
- Real-time notifications.
- File upload and submission management.
- Email notifications for assignment deadlines.
- More detailed academic analytics.
- Automated testing and improved test coverage.

---

## 👨‍💻 Author

**Sanket Ganguly**

- GitHub: [sanketcoder04](https://github.com/sanketcoder04)
- Project Repository: [Joineazy Dashboard](https://github.com/sanketcoder04/Joineazy_Dashboard)

