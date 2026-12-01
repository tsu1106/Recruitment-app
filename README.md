# Recruitment App

A recruitment platform where companies post jobs and jobseekers build a structured
resume in the app (no file uploads). When a jobseeker applies, the resume is scored
against the job requirements by the Gemini API, and companies see applicants ranked
by score.

## Features
- Two roles: company and jobseeker (JWT authentication)
- Companies: post, close and delete jobs; view applicants ranked by AI score;
  applicants under 50% are hidden (with a toggle); view resumes; schedule
  interviews, accept or reject
- Jobseekers: browse and filter jobs, resume form with preview and PDF export,
  apply, track application status
- AI scoring: computed once at application time and stored, with strengths and gaps
- Messaging: UI prototype with sample data

## Tech stack
Angular, Tailwind CSS, Node.js, Express, MongoDB (Atlas), Gemini API

## Run locally

### Backend
```
cd server
npm install
```
Create `server/.env`:
```
PORT=5000
MONGO_URI=<your MongoDB connection string>
JWT_SECRET=<a long random string>
GEMINI_API_KEY=<your Gemini API key>
GEMINI_MODEL=gemini-3.8-flash
GEMINI_FALLBACK_MODEL=gemini-3.5-flash-lite
```
```
npm run dev
```

### Frontend
```
cd client
npm install
ng serve
```
Open http://localhost:4200

## Design decisions
- Structured resume form instead of file uploads: no file storage, and the data
  sent to the AI is clean and validated.
- Score computed at apply time and stored on the application, with a snapshot of
  the resume, so the company always sees what was actually scored.
- Gemini returns sub-scores (skills, experience, education) as structured JSON and
  the server sums them, which is more consistent than asking for one number.
- The 50% threshold is a query filter, so hidden applicants stay in the database.

## Future work
Real-time messaging (Socket.IO), email notifications, saved searches.