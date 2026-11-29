# FrameFlow – Photography Workflow Manager

A modern, responsive Photography Workflow Management System built to simplify and organize the daily workflow of photographers.

**Live Demo:** https://frame-flow-jufv64osn-maheecse.vercel.app/

**GitHub Repository:** https://github.com/maheecse/FrameFlow

## About The Project

FrameFlow is designed to help photographers manage their photography business from a single dashboard.

Instead of managing clients, photoshoot projects, schedules, and deliveries separately, FrameFlow brings these essential tasks together in one organized platform.

The application provides a clean dashboard, easy project management, client records, shoot scheduling, and delivery tracking.

## Main Features

### 1. Dashboard

- Overview of photography activities.
- Total projects and client statistics.
- Upcoming photoshoot information.
- Pending delivery overview.
- Dynamic statistics based on project data.

### 2. Projects Management

- Create new photography projects.
- Edit existing project information.
- Delete projects.
- Track project status and progress.
- Organize photography assignments.

### 3. Clients Management

- Add new clients.
- Store client information.
- Update and delete client records.
- Connect clients with their photography projects.

### 4. Schedule Management

- Organize photoshoot schedules.
- Manage shoot dates and times.
- Keep track of upcoming photography sessions.

### 5. Deliveries Management

- Track photo delivery progress.
- Manage delivery statuses.
- Monitor pending and completed deliveries.

## Additional Features

- Create, Read, Update, and Delete (CRUD) operations.
- Search and filtering functionality.
- Form validation.
- LocalStorage-based data persistence.
- Responsive user interface.
- Toast notifications and dialog interactions.
- Navigation between different application pages.

## Technology Stack

| Technology       | Purpose                           |
| ---------------- | --------------------------------- |
| React.js         | Frontend UI development           |
| Vite             | Development server and build tool |
| JavaScript       | Application logic                 |
| Tailwind CSS     | Styling and responsive design     |
| React Router DOM | Page navigation                   |
| Lucide React     | Icons                             |
| Radix UI         | UI interaction primitives         |
| LocalStorage     | Client-side data persistence      |

## Application Pages

| Page       | Route         |
| ---------- | ------------- |
| Dashboard  | `/`           |
| Projects   | `/projects`   |
| Clients    | `/clients`    |
| Schedule   | `/schedule`   |
| Deliveries | `/deliveries` |

## Installation & Setup

Follow these steps to run FrameFlow locally.

**1. Clone the repository**

```bash
git clone https://github.com/maheecse/FrameFlow.git
```

**2. Navigate to the project directory**

```bash
cd FrameFlow
```

**3. Install dependencies**

```bash
npm install
```

**4. Start the development server**

```bash
npm run dev
```

**5. Build for production**

```bash
npm run build
```

## Data Storage

FrameFlow uses browser LocalStorage to persist application data.

This means the application can save and retrieve data locally without requiring a separate backend server or database.

## Project Purpose

The main goal of FrameFlow is to make photography workflow management easier, faster, and more organized.

It provides photographers with a centralized platform to manage clients, projects, schedules, and photo deliveries efficiently.

## Deployment

The application is deployed using Vercel.

**Live Website:** https://frame-flow-jufv64osn-maheecse.vercel.app/

---

**Developed by Mahee**

CSE Student | Photographer | Developer
