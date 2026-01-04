# Singularity - AI Startup Founder Assistant

An intelligent chatbot application designed to assist startup founders with personalized guidance, goal tracking, and AI-powered action plans.

## Features

- 🤖 **AI-Powered Chat Bubbles**: Multiple conversation contexts with Gemini AI
- 🎯 **Goal Tracking**: "Things on My Plate" feature with AI-suggested actions
- 📊 **Personalized Experience**: Questionnaire-based customization
- 💾 **Save Important Chats**: Bookmark conversations for quick access
- 🔐 **JWT Authentication**: Secure signup/signin process
- 🎨 **Modern UI**: Clean yellow-themed design inspired by Nebulaa Gravity

## Tech Stack

- **Frontend**: React 18, React Router, Framer Motion, Axios
- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **AI**: Google Gemini API
- **Authentication**: JWT (JSON Web Tokens)

## Project Structure

```
Singularity/
├── client/                      # React frontend
│   ├── public/
│   │   ├── images/
│   │   │   ├── logo.svg         # Light theme logo
│   │   │   └── logo-dark.svg    # Dark theme logo
│   │   └── singularity-icon.svg # Favicon
│   ├── src/
│   │   ├── components/
│   │   │   └── Layout.jsx       # Main app layout
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # Authentication context
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Questionnaire.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── ChatView.jsx
│   │   │   ├── ThingsOnPlate.jsx
│   │   │   └── SavedChats.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── chatService.js
│   │   │   └── goalService.js
│   │   ├── styles/
│   │   │   ├── index.css
│   │   │   ├── Auth.css
│   │   │   ├── Questionnaire.css
│   │   │   ├── Layout.css
│   │   │   ├── Dashboard.css
│   │   │   ├── ChatView.css
│   │   │   ├── ThingsOnPlate.css
│   │   │   └── SavedChats.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── server/                      # Node.js backend
│   ├── config/
│   │   └── db.js               # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── chatController.js
│   │   └── goalController.js
│   ├── middleware/
│   │   └── auth.js             # JWT middleware
│   ├── models/
│   │   ├── User.js
│   │   ├── ChatBubble.js
│   │   └── Goal.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── chat.js
│   │   └── goals.js
│   ├── services/
│   │   └── geminiService.js    # Gemini AI integration
│   ├── server.js
│   ├── .env
│   └── package.json
│
└── README.md
```

## Logo Path

Place your custom logo images in:
```
client/public/images/logo.svg        # Main logo (light background)
client/public/images/logo-dark.svg   # Logo for dark backgrounds
client/public/singularity-icon.svg   # Favicon/icon
```

## Setup Instructions

### Prerequisites

- Node.js 18+ installed
- MongoDB Atlas account (connection string provided)
- Google Gemini API key (provided)

### Backend Setup

1. Navigate to the server directory:
   ```bash
   cd server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the server:
   ```bash
   npm run dev
   ```
   
   The server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the client directory:
   ```bash
   cd client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```
   
   The app will run on `http://localhost:3000`

## Environment Variables

The `.env` file in the server directory contains:

```
PORT=5000
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your_jwt_secret
JWT_EXPIRE=30d
GEMINI_API_KEY=your_gemini_api_key
```

## Features Overview

### 1. Authentication
- JWT-based signup/signin
- Protected routes
- User session management

### 2. Questionnaire
After signup, users complete a questionnaire about:
- Startup name and industry
- Current stage (idea, MVP, growth, scaling)
- Team size and funding status
- 6-month goals
- Biggest challenges
- Target market and revenue

### 3. Dashboard (Chat Bubbles)
- Multiple chat contexts displayed as bubbles
- Create new chats with categories
- AI-generated topic suggestions
- Cross-bubble context awareness

### 4. Chat View
- Full-screen chat interface
- Real-time AI responses
- Save/bookmark chats
- Starter prompts for empty chats

### 5. Things on My Plate
- Create goals with target dates
- AI-generated action items
- Progress tracking with visual indicators
- Milestone management
- Regenerate suggestions feature

### 6. Saved Chats
- View all bookmarked conversations
- Quick access to important chats
- Easy unsave/delete options

### 7. Right Panel (Future Integrations)
Three icons reserved for future app connections:
- Grid: Integrations
- Link: Connections
- Settings: Configuration

## Color Theme

Based on the Nebulaa Gravity dashboard design:
- Primary: `#F5A623` (Yellow/Gold)
- Primary Light: `#F7B84B`
- Background: `#F9FAFB`
- White: `#FFFFFF`
- Text: `#111827`

## API Endpoints

### Auth
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/questionnaire` - Submit questionnaire
- `PUT /api/auth/profile` - Update profile

### Chat
- `GET /api/chat/bubbles` - Get all chat bubbles
- `POST /api/chat/bubbles` - Create new bubble
- `GET /api/chat/bubbles/:id` - Get single bubble
- `POST /api/chat/bubbles/:id/message` - Send message
- `PUT /api/chat/bubbles/:id/save` - Toggle save
- `DELETE /api/chat/bubbles/:id` - Delete bubble
- `GET /api/chat/suggestions` - Get AI suggestions
- `GET /api/chat/saved` - Get saved chats

### Goals
- `GET /api/goals` - Get all goals
- `POST /api/goals` - Create goal
- `GET /api/goals/:id` - Get single goal
- `PUT /api/goals/:id` - Update goal
- `DELETE /api/goals/:id` - Delete goal
- `POST /api/goals/:id/actions` - Add action
- `PUT /api/goals/:id/actions/:actionId` - Update action
- `POST /api/goals/:id/regenerate` - Regenerate suggestions

## License

MIT License
