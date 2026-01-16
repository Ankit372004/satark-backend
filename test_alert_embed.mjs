

async function testAlertEmbed() {
    console.log("🚀 Starting Alert Embed Test...");

    try {
        // 1. Login
        const loginRes = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'dcp.newdelhi@delhipolice.gov.in', password: 'hashed_password_123' })
        });

        const loginData = await loginRes.json();
        const token = loginData.token;
        console.log("🔑 Logged in");

        // 2. Submit Alert with Embed
        const payload = {
            incident_details: {
                title: "ALERT: Traffic Advisory",
                description: "Heavy traffic due to VIP movement.",
                name: "Traffic HQ",
                contact: "OFFICIAL-CHANNEL"
            },
            identity_mode: "OFFICIAL",
            jurisdiction_id: "11111111-1111-1111-1111-111111111111",
            incident_time: new Date().toISOString(),
            notice_type: "public_alert",
            category_id: "other",
            priority: "HIGH",
            details: {
                severity: "High",
                location: "Central Delhi",
                instructions: "Avoid India Gate circle.",
                link_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
            },
            is_public: true,
            status: "ALERT"
        };

        const formData = new FormData();
        formData.append('payload', JSON.stringify(payload));

        const response = await fetch('http://localhost:5000/api/leads', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData
        });

        const result = await response.json();

        if (response.ok) {
            console.log("✅ Alert Submitted!");
            console.log("📦 Lead ID:", result.lead.id);

            // Fetch Full Details to Verify
            const detailRes = await fetch(`http://localhost:5000/api/leads/${result.lead.id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const detailData = await detailRes.json();
            console.log("🔗 Stored Details:", detailData.details);

            if (detailData.details && detailData.details.link_url === payload.details.link_url) {
                console.log("✅ Verified: link_url stored correctly.");
            } else {
                console.error("❌ Mismatch: link_url lost or invalid.");
                process.exit(1);
            }
        } else {
            console.error("❌ Failed:", result);
            process.exit(1);
        }

    } catch (error) {
        console.error("❌ Network Error:", error);
        process.exit(1);
    }
}

testAlertEmbed();
