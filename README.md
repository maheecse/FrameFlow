# FrameFlow – Photography Workflow Manager

**Capture Moments. Manage Everything.**

FrameFlow is a responsive React single-page application for organizing a photography studio. It brings projects, clients, shoot schedules and delivery progress together in one clean workspace.

## Features
- Dashboard with live project, client, shoot and delivery statistics
- Project CRUD, category/status filtering, search and project details
- Client CRUD, email validation, linked project overview
- Shoot schedule CRUD with date, time, location and project selection
- Delivery tracking with editing progress and delivery status controls
- LocalStorage persistence with realistic starter records
- Responsive desktop sidebar and mobile navigation
- Toast feedback, inline form validation and delete confirmation
- React Router SPA navigation and Vercel rewrite configuration

## Technology stack
React 18, Vite, JavaScript, Tailwind CSS 4, React Router DOM, Lucide React, Sonner and Radix UI primitives. The interface follows shadcn/ui design conventions with lightweight reusable components to keep the source beginner-friendly.

## Installation
```bash
npm install
npm run dev
```
Open the local URL printed by Vite (usually `http://localhost:5173`).

## Production build
```bash
npm run build
npm run preview
```

## Screenshots
Add screenshots of the dashboard, projects, clients, schedule and deliveries here after running the app.

## Deployment
- GitHub repository: `https://github.com/your-username/frameflow`
- Live deployment: `https://your-project.vercel.app`

Import the repository into Vercel and use the default Vite build command (`npm run build`) and output directory (`dist`). `vercel.json` includes an SPA rewrite so direct route visits and refreshes resolve to the React app.

## Data
All records are stored in browser LocalStorage using `frameflow_projects`, `frameflow_clients`, `frameflow_schedules` and `frameflow_deliveries`. Use the browser's site data controls to reset the demo dataset.
