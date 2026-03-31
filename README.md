# Dental Clinic Application

A React-based Dental Clinic SaaS application built with TypeScript, following Atomic Design principles.

## Features

- **Authentication**: User registration and login
- **Patient Management**: Create and view patients
- **Appointment Management**: View and update appointment statuses
- **Payment Management**: View payment records
- **Clinic Management**: Manage clinic profiles
- **Service Management**: Manage dental services
- **Reports**: View revenue and patient volume reports

## Tech Stack

- React 18
- TypeScript
- Vite
- React Router
- Axios
- Tailwind CSS

## Project Structure (Atomic Design)

```
src/
├── components/
│   ├── atoms/          # Basic building blocks (Button, Input, Card, etc.)
│   ├── molecules/      # Simple combinations of atoms (Table, etc.)
│   ├── organisms/      # Complex components (Forms, etc.)
│   └── templates/      # Page layouts (DashboardLayout)
├── pages/              # Full page components
├── services/           # API service layer
├── contexts/           # React contexts (Auth)
└── types/              # TypeScript type definitions
```

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Build for production:
```bash
npm run build
```

## API Configuration

The application expects the API to be running at `http://localhost:8080/api`. Update the `API_BASE_URL` in `src/services/api.ts` if your API is running on a different address.

## Environment Setup

Make sure your backend API is running and accessible at the configured URL before using the application.
