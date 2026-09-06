# HireBoard

A full-stack job portal web application where job seekers can browse and apply for jobs, and recruiters/admins can post jobs and manage applicants — built on the MERN stack.

## Features

- User authentication (signup/login) with role-based access for **Job Seekers** and **Recruiters**
- Recruiters can create companies, post jobs, and view/manage applicants
- Job seekers can browse jobs, filter by category, view job details, and apply
- Applied jobs tracking for users
- Profile management with resume/profile photo upload (via Cloudinary)
- Admin dashboard for managing companies, jobs, and applications
- Responsive UI built with reusable components

## Tech Stack

**Frontend**
- React (Vite)
- Redux Toolkit for state management
- Tailwind CSS
- shadcn/ui components

**Backend**
- Node.js + Express
- MongoDB with Mongoose
- JWT-based authentication
- Multer + Cloudinary for file uploads

## Project Structure

```
HireBoard/
├── backend/
│   ├── controllers/    # Route logic (application, company, job, user)
│   ├── middlewares/    # Auth middleware, file upload handling
│   ├── models/         # Mongoose schemas
│   ├── routes/         # API routes
│   ├── utils/          # DB connection, Cloudinary, helpers
│   └── index.js         # Entry point
├── frontend/
│   ├── src/
│   │   ├── components/  # UI components (including admin & auth views)
│   │   ├── hooks/       # Custom React hooks for data fetching
│   │   ├── redux/       # Redux slices and store
│   │   └── utils/       # Constants and helpers
│   └── index.html
└── README.md
```

## Getting Started

### Prerequisites
- Node.js installed
- A MongoDB database (local or MongoDB Atlas)
- A Cloudinary account (for image/file uploads)

### 1. Clone the repository
```bash
git clone https://github.com/soumik1310/HireBoard.git
cd HireBoard
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file inside `backend/` with the following:
```env
MONGO_URI=your_mongodb_connection_string
PORT=8000
SECRET_KEY=your_jwt_secret_key
CLOUD_NAME=your_cloudinary_cloud_name
API_KEY=your_cloudinary_api_key
API_SECRET=your_cloudinary_api_secret
```

Run the backend:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

The app should now be running locally — backend on `http://localhost:8000` and frontend on the Vite dev server (typically `http://localhost:5173`).

## License

This project is open source and available for learning purposes.
