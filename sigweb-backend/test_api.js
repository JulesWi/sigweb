(async () => {
  try {
    const base = 'http://localhost:4000/api';
    // Login
    const loginRes = await fetch(base + '/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin123' })
    });
    const loginJson = await loginRes.json();
    console.log('LOGIN STATUS', loginRes.status, loginJson);

    if (!loginJson || !loginJson.token) {
      console.error('Login failed, aborting');
      process.exit(1);
    }

    const token = loginJson.token;

    // Get layers
    const layersRes = await fetch(base + '/layers', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const layersJson = await layersRes.json();
    console.log('LAYERS STATUS', layersRes.status, layersJson);
  } catch (err) {
    console.error('ERROR', err);
    process.exit(1);
  }
})();
