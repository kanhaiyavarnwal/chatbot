# 🤖 AI-Powered Chatbot

An AI-powered chatbot built using the MERN Stack and Google Gemini API. This application provides intelligent conversational experiences with AI-generated responses, user authentication, email verification, and secure API handling.

## 🚀 Features

- **AI Chatbot:** Intelligent conversations powered by Google Gemini.
- **User Authentication:** Secure registration and login using JWT.
- **Password Encryption:** Password hashing with bcrypt.
- **Email Verification:** email functionality using Nodemailer.
- **Rate Limiting:** Protects APIs against excessive requests using Express Rate Limit.
- **Chat Management:** Manage conversations and chat history.
- **Streaming Responses:** Supports real-time AI response streaming .
- **Responsive UI:** Modern frontend built with React and Tailwind CSS.
- **Error Handling:** Handles authentication, API, and AI-related errors.

## 🛠️ Tech Stack

### Frontend
- React.js 19
- Vite
- Tailwind CSS 4
- React Router DOM
- Axios
- Lucide React
- React Markdown
- React Hot Toast

### Backend
- Node.js
- Express.js 5
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- Bcrypt
- Nodemailer
- Express Rate Limit
- Google Gemini API

## 📁 Project Structure


AI-Chatbot/
        |----->backend
        |       |--src
        |       |  |--config
        |       |  |--controller
        |       |  |--middleware
        |       |  |--models
        |       |  |--routers
        |       |  |--services
        |       |  |--app.js
        |       |  |--constant.js
        |       |  |--config
        |       |
        |       |--.env
        |       |--Package.json
        |       
        |       
        |----->frontend       
        |       |-- src
        |       |   |--components
        |       |   |--context
        |       |   |--pages
        |       |   |--services
        |       |   |--App.jsx
        |       |   |--index.css
        |       |   |--main.jsx
        |       |--.env  
        |       |--Package.json 
        |
        |------->ReadMe.md


*Note: Adjust the folder structure according to your actual project.*

## ⚙️ Installation & Setup

### 1. Clone the Repository


    git clone https://github.com/kanhaiyavarnwal/chatbot.git
    cd AI-Chatbot


### 2. Backend Setup


    cd backend
    npm install


Create a `.env` file inside the backend directory:

 
    GOOGLE_API_KEY=your_google_api_key
    PORT=

    MONGODB_URL=your_mongodb_connection_string
    JWT_SECRET=your_jwt_secret

    GEMINI_CHAT_MODEL=gemini-3.5-flash
    GEMINI_EMBEDDING_MODEL=gemini-embedding-001

    EMAIL_USER=your_email@gmail.com
    EMAIL_PASS=your_email_app_password


Start the backend server:

   npm run dev


Backend runs at:

 
    http://localhost:5000


### 3. Frontend Setup

    Open another terminal:


    cd frontend
    npm install

Create a `.env` file inside the frontend directory:

  VITE_BACKEND_URL=your_backend_url

    npm run dev

Frontend runs at the Vite development URL, usually:


    http://localhost:5173


## 🔐 Environment Variables

| Variable | Description |
|---|---|
| GOOGLE_API_KEY | Google Gemini API key |
| PORT | Backend server port |
| MONGODB_URL | MongoDB connection URL |
| JWT_SECRET | Secret key for JWT authentication |
| GEMINI_CHAT_MODEL | Gemini chat model |
| GEMINI_EMBEDDING_MODEL | Gemini embedding model |
| EMAIL_USER | Sender email address |
| EMAIL_PASS | Email app password |

**Important:** Never commit your `.env` file or expose API keys and secrets publicly.

## 🛡️ Security

- JWT-based authentication.
- Bcrypt password hashing.
- Email verification using Nodemailer.
- API request protection using Express Rate Limit.
- Environment variables for sensitive credentials.
- Input validation and error handling.

## 🧠 AI Integration

The application integrates Google Gemini to provide AI-powered conversations.

AI concepts explored during development:

- Large Language Models (LLMs)
- Tokens and Tokenization
- Context Windows
- Transformers and Attention
- Prompt Engineering
- Conversation History and Memory
- Streaming AI Responses

## 📌 Future Improvements

- Retrieval-Augmented Generation (RAG).
- Vector Database Integration.
- LangChain Integration.
- LangGraph for AI workflows.
- Advanced AI memory management.
- Multiple AI model support.

## 👨‍💻 Author

**Kanhaiya Burnwal**

Full Stack Developer | Exploring AI Engineering

---

⭐ If you find this project useful, consider giving it a star!