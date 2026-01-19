# SmartATS - Resume Analyzer

This is a Full-Stack Resume Analyzer application using React (Frontend) and Python (Backend).

## Setup & Run Locally

### Prerequisites
- Node.js (v18+)
- Python (v3.10+)
- Gemini API Key

### Backend Setup (Python)

1.  Navigate to the `server` folder (or root if running as is).
2.  Install Python dependencies:
    ```bash
    pip install -r backend_requirements.txt
    ```
3.  Set up your environment variables:
    - Create a `.env` file in the root.
    - Add your key: `GEMINI_API_KEY=your_key_here`

### Frontend Setup (Node.js/React)

1.  Install Node dependencies:
    ```bash
    npm install
    ```
2.  Run the application:
    ```bash
    npm run dev
    ```

## Application Flow
1.  **Login/Signup:** Create an account (data is stored in-memory, resets on restart).
2.  **Home:** Upload a PDF resume and paste the job description.
3.  **Analyze:** The app extracts text from the PDF and uses Gemini AI to compare it with the job description.
4.  **Results:** View your ATS score, matched skills, and suggestions.

## Tech Stack
- **Frontend:** React, Vite, TailwindCSS, Shadcn UI
- **Backend:** Express (Server), Python (Analysis Logic)
- **AI:** Google Gemini
