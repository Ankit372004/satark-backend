

async function publishRealAlert() {
    console.log("🚀 Publishing 'Eyes and Ears' Republic Day Alert...");

    try {
        // 1. Login (Officer)
        const loginRes = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'dcp.newdelhi@delhipolice.gov.in', password: 'hashed_password_123' })
        });

        if (!loginRes.ok) throw new Error("Login failed");
        const { token } = await loginRes.json();
        console.log("🔑 Officer Authenticated");

        // 2. Prepare Payload
        const payload = {
            incident_details: {
                title: "ALERT: 'Eyes and Ears' Scheme - Republic Day 2026",
                description: "Ahead of #RepublicDay2026, Delhi Police conducted a mass public awareness programme under the 'Eyes and Ears' Scheme. The initiative focuses on active community participation, timely sharing of information, and collective responsibility to ensure safer neighbourhoods.",
                name: "Delhi Police HQ",
                contact: "OFFICIAL-CHANNEL"
            },
            identity_mode: "OFFICIAL",
            jurisdiction_id: "11111111-1111-1111-1111-111111111111", // HQ
            incident_time: new Date().toISOString(),
            notice_type: "public_alert",
            category_id: "other",
            priority: "HIGH",
            details: {
                severity: "High",
                location: "Delhi (Citywide)",
                instructions: "Citizens are encouraged to remain alert & vigilant. If you see something, say something. Report suspicious activity via 112 or the Satark App.",
                link_url: "https://x.com/DelhiPolice/status/2010339511050579994?s=20",
                additional_info: "Around 10K representatives attended the program at 199 police stations."
            },
            is_public: true,
            status: "ALERT"
        };

        const formData = new FormData();
        formData.append('payload', JSON.stringify(payload));

        // 3. Submit
        const response = await fetch('http://localhost:5000/api/leads', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData
        });

        const result = await response.json();

        if (response.ok) {
            console.log("✅ Alert Published Successfully!");
            console.log("📦 Lead ID:", result.lead.id);
            console.log("🔗 Twitter Link Stored:", result.lead.details.link_url);
            console.log("📢 Public View: http://localhost:3000/dashboard/case/" + result.lead.id);
        } else {
            console.error("❌ Failed to Publish:", result);
        }

    } catch (error) {
        console.error("❌ Execution Error:", error);
    }
}

publishRealAlert();
