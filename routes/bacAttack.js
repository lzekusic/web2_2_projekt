import express from 'express';
import { pool } from '../src/db.js';
const router = express.Router();

export function requireAuth(req, res, next) {
  if (!req.session.user) return res.redirect('/login');
  next();
}

router.get('/account', requireAuth, async (req, res) => {
  const vulnerability= req.session.vulnerabilities?.bac;
  const id = parseInt(req.query.id);
  const result = await pool.query('SELECT * FROM accounts WHERE id=$1', [id]);
  const account = result.rows[0];

  if (!account) return res.status(404).send('Not found');

  if (!vulnerability) {
    if (account.owner_id !== req.session.user.id)
      return res.status(403).send('Forbidden');
  }
  res.render('account', { account, vulnerability});
});

export default router;
