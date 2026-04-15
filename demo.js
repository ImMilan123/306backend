// Demo script: simulates 10 concurrent PC sessions
// Run with: node demo.js http://localhost:3000
// Or:       node demo.js http://13.218.189.98

const BASE_URL = process.argv[2] || 'http://localhost:3000';

async function demo() {
  console.log(`\n=== Netcafe Demo - 10 Concurrent Sessions ===`);
  console.log(`Server: ${BASE_URL}\n`);

  // 1. Login
  console.log('1) Logging in as admin...');
  const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'admin123' }),
  });
  const { token } = await loginRes.json();
  console.log('   Token received.\n');

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };

  // 2. Get all computers
  console.log('2) Fetching all 10 computers...');
  const pcsRes = await fetch(`${BASE_URL}/api/computers`, { headers });
  const pcs = await pcsRes.json();
  console.log(`   Found ${pcs.length} computers.\n`);

  // 3. Start sessions on all 10 PCs simultaneously
  console.log('3) Starting sessions on all 10 PCs...');
  const startPromises = pcs.map((pc) =>
    fetch(`${BASE_URL}/api/sessions/start`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ computer_id: pc.id }),
    }).then((r) => r.json())
  );
  const sessions = await Promise.all(startPromises);
  sessions.forEach((s, i) => {
    console.log(`   ${pcs[i].name}: session ${s.id.slice(0, 8)}... started`);
  });

  // 4. Show all PCs are now occupied
  console.log('\n4) Checking PC statuses...');
  const statusRes = await fetch(`${BASE_URL}/api/computers`, { headers });
  const statuses = await statusRes.json();
  statuses.forEach((pc) => {
    console.log(`   ${pc.name}: ${pc.status}`);
  });

  // 5. Wait a few seconds to simulate usage
  console.log('\n5) Simulating usage (waiting 5 seconds)...');
  await new Promise((r) => setTimeout(r, 5000));

  // 6. Stop all sessions
  console.log('\n6) Stopping all sessions...');
  const stopPromises = sessions.map((s, i) =>
    fetch(`${BASE_URL}/api/sessions/${s.id}/stop`, {
      method: 'POST',
      headers,
    }).then((r) => r.json())
  );
  const ended = await Promise.all(stopPromises);
  ended.forEach((s, i) => {
    console.log(
      `   ${pcs[i].name}: ${s.duration_minutes} min, CHF ${s.cost}`
    );
  });

  // 7. Show all PCs are available again
  console.log('\n7) Final PC statuses...');
  const finalRes = await fetch(`${BASE_URL}/api/computers`, { headers });
  const finalPcs = await finalRes.json();
  finalPcs.forEach((pc) => {
    console.log(`   ${pc.name}: ${pc.status}`);
  });

  // 8. Show total revenue
  const total = ended.reduce((sum, s) => sum + parseFloat(s.cost), 0);
  console.log(`\n=== Total Revenue: CHF ${total.toFixed(2)} ===\n`);
}

demo().catch(console.error);
