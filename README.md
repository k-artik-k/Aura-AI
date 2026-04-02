# Aura AI - Offline Student Chatbot

Aura AI is an offline, privacy-first chatbot built entirely from scratch for students. It runs an intelligent Large Language Model directly on your machine without needing external API keys or an internet connection. It features a stunning, minimalist UI inspired by premium assistants like Gemini and ChatGPT.

## 🚀 Tech Stack

### Frontend
- **Framework**: [React](https://reactjs.org/) + [Vite](https://vitejs.dev/)
- **Styling**: Vanilla CSS with modern CSS variables, utilizing Google's `Outfit` font for a sleek finish.
- **Icons**: `lucide-react`
- **Markdown Handling**: `react-markdown` to properly format the AI's responses (code blobs, bolding, italics).

### Backend
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/) + Uvicorn
- **AI Engine**: Python `transformers` and `torch`.
- **Model**: `Qwen/Qwen2.5-0.5B-Instruct` – A highly capable, 0.5 Billion parameter instruct model optimized to run quickly on standard CPUs.

---

## 🛠️ How to Start the App

Since Aura AI consists of both a frontend interface and a backend server handling the AI inference, you must start both.

### 1. Start the Backend AI Server
This runs the local AI model on your machine.
1. Open a terminal.
2. Navigate into the backend folder:
   ```bash
   cd backend
   ```
3. Run the automated startup script:
   ```bash
   run_backend.bat
   ```
   *(Note: The very first time you run this, it will download the ~1GB AI model to your computer. Afterward, it will load instantly completely offline!)*

### 2. Start the Frontend UI
This runs the beautiful web interface you interact with.
1. Open a **new** terminal window (keep the backend server running!).
2. Navigate into the frontend folder:
   ```bash
   cd frontend
   ```
3. Install the required Node dependencies (only needed the first time):
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open the link displayed in your terminal (usually `http://localhost:5173/`) in your browser to chat with Aura AI!

---

## 🧠 How It Works (Architecture)

If you are curious about how this functions completely offline:

1. **The Backend (FastAPI + Transformers)**: When you run the `run_backend.bat` script, it creates a Python environment, downloads the open-source `Qwen2.5-0.5B-Instruct` AI model (which is a lightweight, 0.5 billion parameter model), and loads it into your computer's RAM. It then starts a local web server on port `8000` listening for chat requests.
2. **The Frontend (React + Vite)**: When you type a message into the UI, React sends an HTTP request to your local backend server. 
3. **Streaming Response**: The Python backend feeds your message to the AI model. As the AI generates words (tokens) one by one, the backend instantly streams them back to the frontend using Server-Sent Events (SSE). This creates the "live typing" effect you see in premium chatbots without ever sending data to the outside internet!

---

## 💡 Notes on Personalization
- To update the styling, modify `frontend/src/index.css`.
- To swap the local AI model to something larger/smarter like Llama-3, edit the `MODEL_NAME` inside `backend/main.py`. Note that larger models will run significantly slower on standard CPUs without GPU acceleration.
- The default behavior streams token-by-token (Server-Sent Events) to provide the live "ChatGPT typing" experience.
