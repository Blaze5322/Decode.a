# DecodAI Backend API

> AI-powered code explanation engine — built with Express.js + Anthropic Claude.

DecodAI analyzes any code snippet and returns line-by-line explanations, bug detection, refactor suggestions, quiz questions, and more.

---

## Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/decodai-backend.git
cd decodai-backend
npm install
```

### 2. Set Up Environment

```bash
cp .env.example .env
```

Open `.env` and add your Anthropic API key:

```
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

Get a key at [console.anthropic.com](https://console.anthropic.com).

### 3. Run

```bash
# Development (auto-restarts on file change)
npm run dev

# Production
npm start
```

Server runs at `http://localhost:3000`.

---

## API Reference

### `GET /health`

Returns server status and uptime.

**Response:**
```json
{
  "status": "ok",
  "service": "DecodAI API",
  "version": "3.0.0",
  "uptime_seconds": 120,
  "timestamp": "2026-05-15T10:00:00.000Z"
}
```

---

### `POST /api/decode`

Analyzes a code snippet and returns full DecodAI breakdown.

**Request Body:**
```json
{
  "code": "function add(a, b) { return a + b; }"
}
```

**Response:**
```json
{
  "success": true,
  "usage": {
    "input_tokens": 312,
    "output_tokens": 480
  },
  "data": {
    "language": "JavaScript",
    "complexity": "LOW",
    "complexity_pct": 10,
    "summary": "Defines a simple function that adds two numbers.",
    "bug_count": 0,
    "fix_count": 0,
    "blocks": [
      {
        "id": 1,
        "type": "function",
        "code": "function add(a, b) {",
        "explanation": "Declares a function called add that takes two parameters.",
        "simplified": "Makes a box called add that takes two things.",
        "is_bug": false,
        "bug_desc": ""
      }
    ],
    "diffs": [],
    "quiz": [
      {
        "q": "What does the add function return?",
        "opts": ["Nothing", "a + b", "a * b", "a - b"],
        "ans": 1
      }
    ]
  }
}
```

**Validation Rules:**
- `code` is required, must be a string
- Minimum 5 characters, maximum 8000 characters
- Rate limited to 10 requests per minute per IP

---

### `POST /api/chat`

Ask a follow-up question about previously decoded code.

**Request Body:**
```json
{
  "code": "function add(a, b) { return a + b; }",
  "language": "JavaScript",
  "summary": "Adds two numbers.",
  "question": "What happens if I pass a string instead of a number?"
}
```

**Response:**
```json
{
  "success": true,
  "answer": "If you pass a string, JavaScript will concatenate instead of add. For example, add('1', 2) returns '12' not 3."
}
```

**Validation Rules:**
- `code` and `question` are required
- `question` max 500 characters
- `language` and `summary` are optional but improve answer quality

---

## Rate Limits

| Endpoint | Limit |
|---|---|
| All routes | 100 requests / 15 min |
| `POST /api/decode` | 10 requests / 1 min |

---

## Project Structure

```
decodai-backend/
├── server.js              # Entry point, Express setup
├── package.json
├── .env.example           # Environment variable template
├── .gitignore
├── lib/
│   └── anthropic.js       # Anthropic client singleton
├── middleware/
│   ├── errors.js          # 404 + global error handler
│   └── validate.js        # Request validation
└── routes/
    ├── decode.js          # POST /api/decode
    ├── chat.js            # POST /api/chat
    └── health.js          # GET /health
```

---

## Deploying

### Railway (recommended — free tier)
1. Push to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Add `ANTHROPIC_API_KEY` in environment variables
4. Done — Railway auto-detects Node.js

### Render (free tier)
1. Push to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your repo, set build command `npm install`, start command `npm start`
4. Add `ANTHROPIC_API_KEY` in environment variables

### Environment Variables to Set in Production
| Variable | Value |
|---|---|
| `ANTHROPIC_API_KEY` | Your Anthropic key |
| `PORT` | Usually set automatically by the host |
| `ALLOWED_ORIGINS` | Your frontend URL e.g. `https://decodai.app` |

---

## License

MIT — free to use, modify, and deploy.
