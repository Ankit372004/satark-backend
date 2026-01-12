
async function testWantedFlow() {
    console.log("🚀 Starting Authenticated Wanted Person Flow Test...");

    try {
        // 1. Login to get Token
        const loginRes = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'dcp.newdelhi@delhipolice.gov.in', password: 'hashed_password_123' })
        });

        if (!loginRes.ok) {
            console.error("❌ Login Failed");
            process.exit(1);
        }

        const loginData = await loginRes.json();
        const token = loginData.token;
        console.log("🔑 Logged in using Token:", token.substring(0, 10) + "...");

        // 2. Submit Lead
        const payload = {
            incident_details: {
                title: "WANTED: Gabbar Singh",
                description: "Wanted for Dacoity",
                name: "Officer Test",
                contact: "OFFICIAL-CHANNEL"
            },
            identity_mode: "NAMED",
            jurisdiction_id: "11111111-1111-1111-1111-111111111111",
            incident_time: new Date().toISOString(),
            notice_type: "wanted_person",
            category_id: "other",
            priority: "HIGH",
            details: {
                name: "Gabbar Singh",
                alias: "Gabbar",
                sex: "Male",
                warrant_number: "WRT-999-2026",
                charges: ["Dacoity", "Murder"],
                scars_marks: "Scar on forehead", // Now matches backend
                caution: "Extremely Dangerous"
            },
            is_public: true,
            status: "WANTED", // Should be honored now
            reward_amount: "₹50,000"
        };

        const formData = new FormData();
        formData.append('payload', JSON.stringify(payload));

        const pngSignature = new Uint8Array([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
        const blob = new Blob([pngSignature], { type: 'image/png' });
        formData.append('evidence', blob, 'mugshot.png');

        const response = await fetch('http://localhost:5000/api/leads', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}` // Authenticated
            },
            body: formData
        });

        if (!response.ok) {
            const result = await response.text();
            console.error("❌ Submission Failed Status:", response.status);
            console.error("❌ Submission Failed Body:", result);
            process.exit(1);
        }

        const result = await response.json();

        if (response.ok) {
            console.log("✅ Submission Successful!");
            console.log("📦 Lead ID:", result.lead.id);
            console.log("🏷️  Token:", result.lead.token);
            console.log("📊 Status:", result.lead.status);

            if (result.lead.status === 'WANTED') {
                console.log("✅ Verified: Status is WANTED (Public)");
            } else {
                console.error("❌ Mismatch: Expected WANTED, got", result.lead.status);
                process.exit(1);
            }
        }

    } catch (error) {
        console.error("❌ Network Error:", error);
        process.exit(1);
    }
}

testWantedFlow();
