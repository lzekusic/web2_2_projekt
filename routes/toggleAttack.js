import express from 'express';
const router = express.Router();

router.post('/toggle-vulnerability', (req, res) => {
  const { name, enabled } = req.body;
  req.session.vulnerabilities = req.session.vulnerabilities || {};
  req.session.vulnerabilities[name] = enabled === true;
  res.json({ ok: true });
});

export default router;
