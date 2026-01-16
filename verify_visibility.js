import http from 'http';

const post = (path, body) => new Promise((resolve, reject) => {
    const req = http.request({
        hostname: 'localhost', port: 5000, path, method: 'POST',
        headers: { 'Content-Type': 'application/json' }
    }, res => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve(JSON.parse(data)));
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
});

const get = (path, token) => new Promise((resolve, reject) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const req = http.request({
        hostname: 'localhost', port: 5000, path, method: 'GET', headers
    }, res => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve(JSON.parse(data)));
    });
    req.on('error', reject);
    req.end();
});

async function verify() {
    try {
        console.log("--- 1. Testing Public Feed (Unauthenticated) ---");
        const publicLeads = await get('/api/leads/public-leads?limit=10');
        if (Array.isArray(publicLeads)) {
            const unsafe = publicLeads.filter(l => !['WANTED', 'MISSING', 'ALERT', 'INFO_SEEKING'].includes(l.status));
            if (unsafe.length > 0) {
                console.error("❌ FAILED: Public feed contains unsafe statuses:", unsafe.map(u => u.status));
                process.exit(1);
            } else {
                console.log("✅ PASSED: Public feed only shows safe statuses.");
            }
        } else {
            console.error("❌ FAILED: Public feed did not return array.", publicLeads);
        }

        console.log("\n--- 2. Testing Internal Feed (Authenticated) ---");
        const login = await post('/api/auth/login', { email: 'vikram.singh@delhipolice.gov.in', password: 'password123' });
        if (!login.token) {
            console.error("❌ FAILED: Login failed.", login);
            return;
        }

        const internalLeads = await get('/api/leads/internal-leads?limit=10', login.token);
        if (Array.isArray(internalLeads)) {
            const hasSubmitted = internalLeads.some(l => l.status === 'SUBMITTED');
            if (hasSubmitted) {
                console.log("✅ PASSED: Internal feed includes SUBMITTED leads.");
            } else {
                console.warn("⚠️ WARNING: Internal feed has no SUBMITTED leads (might just be empty data).");
            }
            console.log("✅ Internal feed returned", internalLeads.length, "items.");
        } else {
            console.error("❌ FAILED: Internal feed did not return array.", internalLeads);
        }

    } catch (e) {
        console.error("Verification Error:", e);
    }
}

verify();
