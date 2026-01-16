
async function testGeneralFlow() {
    console.log("🚀 Starting General Intelligence Flow Test...");

    const payload = {
        incident_details: {
            title: "INTEL: Suspicious Activity at Border",
            description: "Observed unmarked trucks moving at night.",
            name: "Officer Test",
            contact: "OFFICIAL-CHANNEL"
        },
        identity_mode: "ANONYMOUS",
        jurisdiction_id: "11111111-1111-1111-1111-111111111111",
        incident_time: new Date().toISOString(),
        category_id: "other", // Fixed: 'general' does not exist in seed
        priority: "MEDIUM",
        details: {
            source: "Anonymous Source",
            location: "North East Border Checkpost"
        },
        is_public: false,
        status: "SUBMITTED",
        reward_amount: null
    };

    const formData = new FormData();
    formData.append('payload', JSON.stringify(payload));

    // Simulate a valid image file (PNG signature)
    const pngSignature = new Uint8Array([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
    const blob = new Blob([pngSignature], { type: 'image/png' });
    formData.append('evidence', blob, 'test_evidence.png');

    try {
        const response = await fetch('http://localhost:5000/api/leads', {
            method: 'POST',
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

            if (result.lead.status === 'SUBMITTED') {
                console.log("✅ Verified: Status is SUBMITTED (Internal Only)");
            } else {
                console.error("❌ Mismatch: Expected SUBMITTED, got", result.lead.status);
            }
        }

    } catch (error) {
        console.error("❌ Network Error:", error);
        process.exit(1);
    }
}

testGeneralFlow();
