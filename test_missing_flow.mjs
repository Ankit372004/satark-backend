

async function testMissingFlow() {
    console.log("🚀 Starting Authenticated Missing Person Flow Test...");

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
        console.log("🔑 Logged in");

        // 2. Submit Lead
        const payload = {
            incident_details: {
                title: "MISSING: Child Priya",
                description: "Missing from public park since yesterday.",
                name: "Officer Test",
                contact: "OFFICIAL-CHANNEL"
            },
            identity_mode: "NAMED",
            jurisdiction_id: "11111111-1111-1111-1111-111111111111",
            incident_time: new Date().toISOString(),
            notice_type: "missing_person",
            category_id: "kidnapping",
            priority: "CRITICAL",
            details: {
                name: "Priya",
                age: 8,
                sex: "Female",
                missing_from: "Children Park, India Gate",
                missing_date: "2025-01-10",
                missing_time: "16:00",
                height: "4'2\"",
                build: "Thin",
                complexion: "Fair",
                hair: "Black, Long",
                eyes: "Black",
                dress_description: "Yellow Frock with white shoes",
                guardian_name: "Ramesh Kumar",
                guardian_contact: "9876543210",
                police_station: "PS Chanakyapuri",
                fir_number: "FIR-123/2025",
                physical_deformity: "Small mole on right cheek"
            },
            is_public: true,
            status: "MISSING",
            reward_amount: "₹25,000"
        };

        const formData = new FormData();
        formData.append('payload', JSON.stringify(payload));

        // Dummy image
        const pngSignature = new Uint8Array([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
        const blob = new Blob([pngSignature], { type: 'image/png' });
        formData.append('evidence', blob, 'child.png');

        const response = await fetch('http://localhost:5000/api/leads', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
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

            if (result.lead.status === 'MISSING') {
                console.log("✅ Verified: Status is MISSING (Public)");
            } else {
                console.error("❌ Mismatch: Expected MISSING, got", result.lead.status);
                process.exit(1);
            }
        }

    } catch (error) {
        console.error("❌ Network Error:", error);
        process.exit(1);
    }
}

testMissingFlow();
