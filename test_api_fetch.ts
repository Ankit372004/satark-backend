
async function testApi() {
    try {
        console.log("Fetching from http://localhost:5000/api/leads/public-leads ...");
        const res = await fetch('http://localhost:5000/api/leads/public-leads?limit=50', {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        });

        console.log(`Status: ${res.status}`);
        if (!res.ok) {
            console.error("Error Response:", await res.text());
            return;
        }

        const data = await res.json();
        console.log(`Leads Found: ${data.length}`);
        if (data.length > 0) {
            console.log("First Lead:", JSON.stringify(data[0], null, 2));
        } else {
            console.log("No leads returned.");
        }

    } catch (e) {
        console.error("Fetch Failed:", e);
    }
}

testApi();
