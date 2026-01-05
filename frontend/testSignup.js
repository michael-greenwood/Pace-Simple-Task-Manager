const fetch = require('node-fetch');

const run = async () => {
  try {
    const res = await fetch('http://localhost:5001/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'node-test@example.com',
        name: 'Node Test',
        password: 'testpass'
      })
    });

    const text = await res.text();
    console.log('Response:', text);
  } catch (err) {
    console.error('Error:', err);
  }
};

run();
