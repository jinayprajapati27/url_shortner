import express from 'express';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connection } from './config/db.js';
import UrlRoute from './routes/urlShortner.js';
import { rateLimit } from 'express-rate-limit';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
});

const app = express();

// ── Middlewares ──
app.use(limiter);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan(':method :url :status :res[content-length] - :response-time ms'));

// ── Static Files ──
app.use(express.static(path.join(__dirname, 'public')));

// ── View Engine ──
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ── Serve UI ──
app.get('/', (req, res) => {
  res.render('index');
});

// ── API + Redirect Routes ──
app.use('/', UrlRoute);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  connection();
  console.log(`Server is running on port : http://localhost:${PORT}`);
});
