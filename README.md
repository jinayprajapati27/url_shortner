# SnapLink — URL Shortener

> A fast, modern URL shortening web app built with **Node.js**, **Express**, and **MongoDB**. Paste any long URL and get a clean, shareable short link in seconds — with a stunning dark-themed UI.

---

## 📸 Preview

The app features a premium dark glassmorphism UI with animated particle backgrounds, gradient text, and smooth micro-animations.

---

## ✨ Features

- 🔗 **Instant URL Shortening** — Generates a unique 8-character short code using `nanoid`
- ♻️ **Duplicate Detection** — If a URL was already shortened, the same short link is returned (no duplicates stored)
- 📋 **One-Click Copy** — Copy your short link to clipboard with animated feedback
- 🕓 **Link History** — Recent links saved to browser `localStorage`, no login required
- 🚦 **Rate Limiting** — 100 requests per IP per 15 minutes via `express-rate-limit`
- 🎨 **Premium UI** — Dark glassmorphism theme, animated blobs, floating particles, responsive design
- 📊 **Live Counter** — Animated stat counting total links you've created in-session
- 🔀 **Auto Redirect** — Visiting a short link redirects you to the original URL instantly

---

## 🛠️ Tech Stack

| Layer      | Technology                     |
|------------|-------------------------------|
| Runtime    | Node.js (ESM modules)         |
| Framework  | Express.js v5                 |
| Database   | MongoDB + Mongoose v9         |
| Templating | EJS                           |
| ID Gen     | nanoid v5                     |
| Logging    | Morgan                        |
| Rate Limit | express-rate-limit v8         |
| Dev Tool   | nodemon                       |
| Frontend   | Vanilla HTML, CSS, JavaScript |
| Fonts      | Outfit + JetBrains Mono (Google Fonts) |

---

## 📁 Project Structure

```
URL_Shortner/
├── config/
│   └── db.js               # MongoDB connection
├── controllers/
│   └── url.controller.js   # getLink & redirectURL logic
├── models/
│   └── urlModel.js         # Mongoose schema (originalURL, shortURL)
├── routes/
│   └── urlShortner.js      # Express router
├── public/
│   ├── css/
│   │   └── style.css       # Full UI design system
│   └── js/
│       └── app.js          # Client-side JS (fetch, copy, history, particles)
├── views/
│   └── index.ejs           # Main HTML page
├── .env                    # Environment variables (not committed)
├── .gitignore
├── package.json
└── server.js               # App entry point
```

---

## ⚙️ Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [MongoDB](https://www.mongodb.com/) (local or Atlas)

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/URL_Shortner.git
cd URL_Shortner
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/uriShortner
```

> For **MongoDB Atlas**, replace `MONGO_URI` with your Atlas connection string.

### 4. Run the App

**Development** (with auto-restart via nodemon):
```bash
npm run dev
```

**Production:**
```bash
npm start
```

Open your browser and visit: **http://localhost:3000**

---

## 🌐 API Reference

### `POST /getLink`

Shortens a URL. Returns the existing short URL if the original was already shortened.

**Request Body:**
```json
{
  "originalurl": "https://example.com/very/long/url/path"
}
```

**Response (201):**
```json
{
  "data": {
    "_id": "...",
    "originalURL": "https://example.com/very/long/url/path",
    "shortURL": "aB3dEf7g",
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

> If the URL already exists in the database, the response key will be `findURI` instead of `data`.

---

### `GET /:shortURL`

Redirects to the original URL associated with the given short code.

**Example:**
```
GET http://localhost:3000/aB3dEf7g
→ 302 Redirect → https://example.com/very/long/url/path
```

---

### `GET /`

Serves the main web UI (the SnapLink frontend).

---

## 🗄️ Database Schema

**Collection:** `uris`

```js
{
  originalURL : String   // required — the full original URL
  shortURL    : String   // required — the 8-char nanoid code
  createdAt   : Date     // auto — Mongoose timestamps
  updatedAt   : Date     // auto — Mongoose timestamps
}
```

---

## 🔒 Rate Limiting

Requests are limited to **100 per IP per 15 minutes**. Exceeding this limit returns a `429 Too Many Requests` response.

---

## 🧩 Environment Variables

| Variable    | Description                        | Default  |
|-------------|------------------------------------|----------|
| `PORT`      | Port the server listens on         | `3000`   |
| `MONGO_URI` | MongoDB connection string          | Required |

---

## 📜 Scripts

| Command       | Description                            |
|---------------|----------------------------------------|
| `npm run dev` | Start dev server with nodemon          |
| `npm start`   | Start production server with Node.js   |

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m 'Add some feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **ISC License**.

---

<div align="center">
  Built with ❤️ using <strong>Node.js</strong> + <strong>MongoDB</strong>
</div>
