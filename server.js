import bodyParser from 'body-parser';
import pgSession from 'connect-pg-simple';
import dotenv from 'dotenv';
import express from 'express';
import session from 'express-session';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool } from './src/db.js';

import authRoutes from './routes/auth.js';
import bacRoutes from './routes/bacAttack.js';
import configRoutes from './routes/toggleAttack.js';
import xssRoutes from './routes/xssAttack.js';

dotenv.config();
const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const PgSession = pgSession(session);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.use(session({
  store: new PgSession({ 
    pool, 
    createTableIfMissing: true  
  }),
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,
    httpOnly: false
  }
}));

app.use((req, res, next) => {
  res.locals.user = req.session?.user || null;
  res.locals.vulnerabilities = req.session?.vulnerabilities || {};
  next();
});

app.use('/', authRoutes);
app.use('/', xssRoutes);
app.use('/', bacRoutes);
app.use('/', configRoutes);

app.get('/', (req, res) => {
  if (!req.session.user) return res.redirect('/login');
  res.render('index', {
    user: req.session.user,
    vulnerabilities: req.session.vulnerabilities || {}
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
