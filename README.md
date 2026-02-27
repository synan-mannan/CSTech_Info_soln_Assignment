# Task Distribution System

A complete MERN stack application for distributing tasks among agents via CSV/XLSX upload.

## Features

- **Admin Authentication**: JWT-based login system with secure password hashing
- **Agent Management**: Create and manage agents with unique credentials
- **CSV/XLSX Upload**: Upload files with FirstName, Phone, and Notes columns
- **Task Distribution**: Automatically distribute tasks equally among active agents
- **Dashboard Insights**: View comprehensive statistics and analytics
- **Task Pagination**: Browse through tasks with paginated views
- **Task Status Tracking**: Track task status (pending, in_progress, completed, failed)

## Tech Stack

- **MongoDB**: Database
- **Express.js**: Backend framework
- **React.js + TypeScript**: Frontend framework
- **Node.js**: Runtime environment
- **JWT**: Authentication
- **Multer**: File upload
- **csv-parser & xlsx**: File parsing

## Project Structure

```
project/
├── Backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── controller/
│   │   ├── authController.js   # Login logic
│   │   ├── agentController.js  # Agent CRUD
│   │   └── taskController.js   # Task management
│   ├── middleware/
│   │   ├── auth.js             # JWT authentication
│   │   └── errorHandler.js     # Error handling
│   ├── models/
│   │   ├── Admin.js            # Admin model
│   │   ├── Agent.js            # Agent model
│   │   └── Task.js            # Task model
│   ├── routes/
│   │   ├── authRoutes.js       # Auth routes
│   │   ├── agentRoutes.js      # Agent routes
│   │   ├── taskRoutes.js       # Task routes
│   │   └── uploadRoutes.js     # Upload routes
│   ├── services/
│   │   └── distributionService.js  # Distribution logic
│   ├── utils/
│   │   └── fileParser.js       # CSV/Excel parsing
│   ├── scripts/
│   │   └── createDefaultAdmin.js  # Create default admin
│   ├── index.js                # Main server file
│   └── package.json
├── Frontend/
│   ├── frontend/
│   │   ├── public/
│   │   │   └── index.html
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   └── ProtectedRoute.tsx
│   │   │   ├── context/
│   │   │   │   └── AuthContext.tsx
│   │   │   ├── pages/
│   │   │   │   ├── Login.tsx
│   │   │   │   ├── Signup.tsx
│   │   │   │   ├── Dashboard.tsx
│   │   │   │   ├── AddAgent.tsx
│   │   │   │   ├── UploadCSV.tsx
│   │   │   │   └── ViewTasks.tsx
│   │   │   ├── services/
│   │   │   │   └── api.ts
│   │   │   ├── App.tsx
│   │   │   ├── App.css
│   │   │   └── index.css
│   │   └── package.json
│   └── package.json
└── README.md
```

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

## Installation

### 1. Clone the repository

```
bash
cd your-project-folder
```

### 2. Install Backend Dependencies

```
bash
cd Backend
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the Backend directory with the following variables:

```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/task-distribution
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=7d
MAX_FILE_SIZE=5242880
```

### 4. Install Frontend Dependencies

```
bash
cd Frontend/frontend
npm install
```

## Running the Application

### 1. Start MongoDB

Make sure MongoDB is running on your system or update the `MONGODB_URI` in `.env` to point to your MongoDB instance.

### 2. Create Default Admin

Run the script to create a default admin user:

```
bash
cd Backend
node scripts/createDefaultAdmin.js
```

This will create an admin with:

- **Email**: admin@example.com
- **Password**: admin123

### 3. Start Backend Server

```
bash
cd Backend
npm run dev
```

The backend will run on http://localhost:5000

### 4. Start Frontend Development Server

```
bash
cd Frontend/frontend
npm run dev
```

The frontend will open on http://localhost:5173

## API Endpoints

### Authentication

| Method | Endpoint        | Description       |
| ------ | --------------- | ----------------- |
| POST   | /api/auth/login | Admin login       |
| GET    | /api/auth/me    | Get current admin |

### Agents

| Method | Endpoint        | Description               |
| ------ | --------------- | ------------------------- |
| GET    | /api/agents     | Get all agents            |
| GET    | /api/agents/:id | Get single agent          |
| POST   | /api/agents     | Create agent              |
| PUT    | /api/agents/:id | Update agent              |
| DELETE | /api/agents/:id | Delete (deactivate) agent |

### Tasks

| Method | Endpoint                                  | Description                                          |
| ------ | ----------------------------------------- | ---------------------------------------------------- |
| GET    | /api/tasks                                | Get all tasks grouped by agent (supports pagination) |
| GET    | /api/tasks?page=1&limit=10                | Get paginated tasks                                  |
| GET    | /api/tasks/stats                          | Get task statistics                                  |
| GET    | /api/tasks/agent/:agentId                 | Get tasks by agent (supports pagination)             |
| GET    | /api/tasks/agent/:agentId?page=1&limit=10 | Get paginated tasks for agent                        |
| PUT    | /api/tasks/:id                            | Update task status                                   |

### Upload

| Method | Endpoint    | Description                         |
| ------ | ----------- | ----------------------------------- |
| POST   | /api/upload | Upload and distribute CSV/XLSX file |

## CSV File Format

The uploaded file should have the following columns:

```
csv
FirstName,Phone,Notes
John Doe,+1234567890,Interested in product
Jane Smith,+0987654321,Call back later
```

### Supported formats:

- CSV (.csv)
- Excel (.xlsx, .xls)

### Column Names (case-insensitive):

- FirstName / firstname / first_name / First Name
- Phone / phone / phone_number / Phone Number
- Notes / notes / Notes

## Dashboard Features

The dashboard provides comprehensive insights:

### Stats Overview

- Total Tasks
- Total Agents
- Active Agents
- Pending Tasks
- In Progress Tasks
- Completed Tasks

### Task Status Breakdown

Visual progress bars showing distribution of tasks by status:

- Pending (yellow)
- In Progress (blue)
- Completed (green)
- Failed (red)

### Tasks by Agent

List showing number of tasks assigned to each agent

## Task Distribution Logic

1. Tasks are distributed equally among all active agents
2. If the number of tasks is not divisible by the number of agents, remaining tasks are distributed sequentially
3. Each task is linked to the assigned agent in MongoDB
4. Tasks can be tracked by status: pending → in_progress → completed/failed

## Pagination

Both task endpoints support pagination:

```
GET /api/tasks?page=1&limit=10
GET /api/tasks/agent/:agentId?page=2&limit=25
```

Response includes:

- `count`: Number of items on current page
- `total`: Total number of items
- `totalPages`: Total number of pages
- `currentPage`: Current page number

## Default Credentials

- **Email**: admin@example.com
- **Password**: admin123

## Building for Production

### Backend

```
bash
cd Backend
npm run build
```

### Frontend

```
bash
cd Frontend/frontend
npm run build
```

The production build will be in `Frontend/frontend/dist/`

## License

ISC
