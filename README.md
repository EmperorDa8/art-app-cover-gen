# 🎵 AI Cover Art Studio

> **Turn your music into visual art.** Upload a track — the AI analyzes its soul and generates four unique album cover concepts tailored to your sound.

![AI Cover Art Studio](.github/preview.png)

---

## ✨ Features

- 🎧 **Drag-and-Drop Upload** — Supports MP3, WAV, and any browser-readable audio format
- 🧠 **AI Audio Analysis** — Powered by **Google Gemini 2.5 Flash**, which reads mood, instrumentation, lyrical themes, and energy
- 🎨 **AI Image Generation** — Generates 4 album cover concepts via **OpenRouter / Imagen 3** based on the analysis
- 🌌 **3D Animated Background** — Real-time WebGL particle field, glowing orbs, and torus knot rendered with **Three.js / React Three Fiber**
- ⚡ **Smooth Animations** — Fluid enter/exit transitions using **Framer Motion**
- 📥 **One-Click Download** — Hover any generated cover to reveal a download button

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | [Next.js 16](https://nextjs.org/) + React 19 |
| **Styling** | Tailwind CSS v4 |
| **3D Graphics** | Three.js + React Three Fiber + Drei |
| **Animations** | Framer Motion |
| **Backend** | FastAPI (Python) |
| **AI — Audio** | Google Gemini 2.5 Flash |
| **AI — Images** | OpenRouter → Google Imagen 3 |

---

## 📁 Project Structure

```
Art app/
└── cover-gen/          # Main application
    ├── src/
    │   └── app/
    │       ├── page.tsx           # Main UI — upload, analysis, gallery
    │       ├── ThreeBackground.tsx # Animated 3D scene
    │       ├── globals.css
    │       └── layout.tsx
    ├── backend/
    │   ├── main.py                # FastAPI server (audio analysis + image generation)
    │   └── requirements.txt
    ├── next.config.ts             # Proxies /api/* → FastAPI on port 8000
    └── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+
- **Python** 3.10+
- A **Google Gemini API key** (requires access to Gemini 2.5 Flash)
- An **OpenRouter API key** (for image generation via Imagen 3)

---

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/art-app-cover-gen.git
cd "art-app-cover-gen/cover-gen"
```

### 2. Configure Environment Variables

Create a `.env.local` file inside the `cover-gen/` directory:

```bash
# cover-gen/.env.local
GEMINI_API_KEY=your_gemini_api_key_here
OPENROUTER_API_KEY=your_openrouter_api_key_here
```

> ⚠️ **Never commit `.env.local`** — it is already listed in `.gitignore`.

### 3. Install Frontend Dependencies

```bash
# Inside cover-gen/
npm install
```

### 4. Set Up the Python Backend

```bash
# Inside cover-gen/backend/
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
```

### 5. Run the App

You need **two terminals** running simultaneously:

**Terminal 1 — FastAPI Backend:**
```bash
cd cover-gen/backend
uvicorn main:app --reload --port 8000
```

**Terminal 2 — Next.js Frontend:**
```bash
cd cover-gen
npm run dev
```

Open your browser at **[http://localhost:3000](http://localhost:3000)**.

---

## 🔄 How It Works

```
1. User uploads an audio file
        ↓
2. Frontend sends file to /api/analyze
        ↓
3. Next.js proxies request to FastAPI (port 8000)
        ↓
4. FastAPI sends audio to Gemini 2.5 Flash
   → Returns: mood summary, lyrical theme, analysis, and 4 art prompts
        ↓
5. Frontend sends each prompt to /api/generate (in parallel)
        ↓
6. FastAPI calls OpenRouter → Imagen 3 for each prompt
        ↓
7. Four unique album cover images are displayed in the gallery
```

---

## 🌐 API Endpoints (FastAPI)

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/analyze` | Accepts audio file, returns mood + art prompts via Gemini |
| `POST` | `/generate` | Accepts text prompt, returns generated image URL via OpenRouter |

> The Next.js `next.config.ts` rewrites `/api/*` → `http://127.0.0.1:8000/*` so the frontend never needs to know the backend port directly.

---

## 🔑 API Keys

| Service | Where to Get | Used For |
|---------|-------------|----------|
| Google Gemini | [aistudio.google.com](https://aistudio.google.com/) | Audio analysis (Gemini 2.5 Flash) |
| OpenRouter | [openrouter.ai](https://openrouter.ai/) | Image generation (Imagen 3 / `google/gemini-3.1-flash-image-preview`) |

---

## 📦 Building for Production

```bash
# Build the Next.js app
cd cover-gen
npm run build
npm start
```

> For production, deploy the FastAPI backend separately (e.g., with Gunicorn + Uvicorn workers) and update the `destination` URL in `next.config.ts` to match your backend's public URL.

---

## 🧑‍💻 Development Notes

- The animated background uses **2,500 particles** rendered with WebGL — performance may vary on lower-end GPUs. Reduce `count` in `ThreeBackground.tsx` if needed.
- Gemini's JSON response is extracted via regex to handle models that occasionally wrap JSON in markdown fences.
- Images are returned as **direct URLs** from OpenRouter and displayed via `<img>` tags.

---

## 📄 License

MIT — feel free to fork, remix, and build on top of this.
