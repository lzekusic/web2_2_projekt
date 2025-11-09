async function toggleVuln(name, enabled) {
  await fetch('/toggle-vulnerability', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, enabled })
  });
  location.reload();
}
