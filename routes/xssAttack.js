import express from 'express';
const router = express.Router();

function escapeHtml(str = '') {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

router.get('/search', (req, res) => {
  const vulnerability= req.session.vulnerabilities?.xss;
  const q = req.query.q || '';
  let output = q;
  if (!vulnerability) output = escapeHtml(q); 
  res.render('search', { q: output, vulnerability});
});

export default router;
