import express from 'express';
import bcrypt from 'bcrypt';
import { pool } from '../src/db.js';

const router = express.Router();

router.get('/login', (req, res) => {
  res.render('login', { error: req.query.err });
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const q = await pool.query('SELECT * FROM users WHERE username=$1', [username]);
  const user = q.rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.redirect('/login?err=1');
  }
  req.session.user = { id: user.id, username: user.username };
  res.redirect('/');
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/login'));
});

export default router;
