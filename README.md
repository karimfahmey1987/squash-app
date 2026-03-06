# Squash Elite OS

A professional squash academy management and player tracking application built with React and Firebase.

## Overview

Squash Elite OS is an all-in-one platform for elite squash training facilities. It enables players, coaches, managers, and administrators to manage training sessions, track performance, analyze technique with AI-powered video, and maintain academy-wide data — all from a single mobile-first interface.

## Features

### Role-Based Access

The app supports four distinct user roles, each with tailored views and capabilities:

- **Player** — Track training sessions, view rankings, manage equipment, and log nutrition
- **Coach** — Manage athletes and schedules
- **Manager** — Academy oversight, configuration, and master data management
- **Admin** — Full system access including database configuration

### Core Modules

- **Hub** — Role-specific dashboard showing readiness scores, strength points, athlete counts, or academy metrics
- **Profile** — Personal biometrics and equipment management (racket, string, shoes, ball type, court temperature)
- **Schedule** — Training session planning with a 14-day scrollable date picker; add, view, and delete sessions
- **AI Court** — Live video analysis using MediaPipe Pose Landmarker for real-time swing tracking
- **Nutrition** — Meal photo scanning for AI-based macro analysis (player role)
- **Stats** — Academy-wide leaderboard ranked by Strength Points (SP)
- **Database Config** — Admin panel for managing master data (rackets, strings, shoes, drills, phases, ball types, categories, styles, tournament types)

### Additional Highlights

- **Multi-language support** — English and Arabic with full RTL layout
- **Real-time sync** — All data is persisted and synchronized through Firebase Firestore
- **AI-powered pose detection** — On-device body tracking using MediaPipe Tasks Vision
- **Mobile-first design** — Dark-themed UI with Tailwind CSS, optimized for mobile devices

## Tech Stack

| Layer        | Technology                        |
| ------------ | --------------------------------- |
| Framework    | React 19                          |
| Styling      | Tailwind CSS 3                    |
| Backend      | Firebase (Auth + Firestore)       |
| AI / Vision  | MediaPipe Tasks Vision            |
| Icons        | Lucide React                      |
| Build Tool   | Create React App (react-scripts)  |
| Testing      | React Testing Library + Jest      |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or later recommended)
- npm

### Installation

```bash
npm install
```

### Development

```bash
npm start
```

Runs the app in development mode at [http://localhost:3000](http://localhost:3000).

### Production Build

```bash
npm run build
```

Builds the app for production into the `build/` folder.

### Testing

```bash
npm test
```

Launches the test runner in interactive watch mode.

## Project Structure

```
squash-app/
├── public/            # Static assets and HTML template
├── src/
│   ├── App.js         # Main application component (all views and logic)
│   ├── App.css        # Application styles
│   ├── index.js       # React entry point
│   └── index.css      # Global styles
├── package.json       # Dependencies and scripts
└── tailwind.config.js # Tailwind CSS configuration
```

## License

This project is private.
