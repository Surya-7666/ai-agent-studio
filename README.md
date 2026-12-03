# AI Agent Studio

A full-stack, model-agnostic multi-agent orchestration platform featuring a custom **Honey Marigold & Espresso Stone** interface, human-in-the-loop execution approvals, OAuth 2.0 channel integrations, and usage-based wallet billing.

- **Live Application:** [ai-agent-studio-omega.vercel.app](https://ai-agent-studio-omega.vercel.app)
- **Backend API:** [ai-agent-studio-290p.onrender.com](https://ai-agent-studio-290p.onrender.com)

---

## Key Features

- **Autonomous & Supervised Agent Execution:** Build custom AI agents with dedicated system instructions, tool permissions, and human-in-the-loop approval cards before executing external write actions.
- **OAuth 2.0 Channel Gateway:** Connect and manage external accounts with encrypted token storage:
  - **Google Workspace:** Send Gmail messages and schedule Google Calendar events.
  - **Instagram Graph API:** Publish image posts and captions to Business/Creator profiles.
  - **LinkedIn:** Publish thought-leadership posts and professional updates.
- **Usage-Based Wallet & Credits:** Integrated **Razorpay** checkout flow for real-time credit top-ups and transaction tracking.
- **Bespoke Executive UI:** Dual-theme (**Light** & **Dark** mode) design system built on a Honey Marigold and Espresso Stone palette with responsive layouts and real-time chat workspaces.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, Tailwind CSS, Lucide Icons, Firebase Authentication |
| **Backend** | Node.js, Express.js, MongoDB Atlas (Mongoose), Firebase Admin SDK |
| **AI & Media** | Google Gemini API, Cloudinary (Image Upload & CDN) |
| **Integrations & Payments** | Google OAuth 2.0, Meta Graph API, LinkedIn OAuth 2.0, Razorpay |
| **Deployment** | Vercel (Frontend), Render (Backend) |

---

## Project Structure

```text
ai-agent-studio/
├── client/                 # React + Vite frontend
│   ├── public/             # Static assets & custom SVG favicon
│   ├── src/
│   │   ├── components/     # Modals (Wallet, AgentBuilder, Integrations), Sidebar, Workspace
│   │   ├── config/         # Firebase & Axios API configuration
│   │   └── App.jsx         # Root layout & theme state
│   ├── vercel.json         # SPA route rewrite rules
│   └── package.json
├── server/                 # Node.js + Express backend
│   ├── src/
│   │   ├── config/         # Database, Firebase Admin, Cloudinary setup
│   │   ├── middleware/     # Auth verification & error handling
│   │   ├── models/         # User, Agent, Chat, Transaction schemas
│   │   ├── routes/         # Auth, Agents, Chats, OAuth, Wallet endpoints
│   │   └── index.js        # Express server entry point
│   └── package.json
└── .gitignore
```

---

## Local Development Setup

### 1. Clone the Repository
```bash
git clone https://github.com/Surya-7666/ai-agent-studio.git
cd ai-agent-studio
```

### 2. Configure Backend (`server/.env`)
Create a `.env` file inside `server/` and add your credentials:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=your_mongodb_atlas_connection_string
TOKEN_ENCRYPTION_KEY=your_64_char_hex_encryption_key

# Firebase Admin
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_CLIENT_EMAIL=your_firebase_client_email
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# Gemini & Cloudinary
GEMINI_API_KEY=your_gemini_api_key
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# OAuth 2.0 Credentials
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REDIRECT_URI=http://localhost:5000/api/oauth/google/callback

META_APP_ID=your_meta_app_id
META_APP_SECRET=your_meta_app_secret
META_REDIRECT_URI=http://localhost:5000/api/oauth/instagram/callback

LINKEDIN_CLIENT_ID=your_linkedin_client_id
LINKEDIN_CLIENT_SECRET=your_linkedin_client_secret
LINKEDIN_REDIRECT_URI=http://localhost:5000/api/oauth/linkedin/callback

# Razorpay
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

### 3. Configure Frontend (`client/.env`)
Create a `.env` file inside `client/`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 4. Install & Run
Open two terminals to start both servers:

```bash
# Terminal 1 — Backend
cd server
npm install
npm run dev

# Terminal 2 — Frontend
cd client
npm install
npm run dev
```

