
async function simulatePublishJsonFail() {
    try {
        const payload = {
            incident_details: {
                title: "WANTED: Edge Case Subject",
                description: "Test",
                name: 'Officer (Self)',
                contact: 'OFFICIAL-CHANNEL',
            },
            identity_mode: 'NAMED',
            jurisdiction_id: '11111111-1111-1111-1111-111111111111',
            incident_time: new Date().toISOString(),
            notice_type: 'wanted_person',
            category_id: 'other',
            priority: 'HIGH',
            is_public: true,
            status: 'WANTED',
            details: {
                name: "Test Subject",
                // CAUSE: sending string instead of array
                charges: "Theft, Fraud, Arson",
                warrant_number: "WRT-123",
                warrant_date: "invalid-date", // Invalid Date
                sex: "Male",
                race: "Other",
                crime_description: "Robbed a bank"
            }
        };

        console.log("Sending Edge Case JSON Request...");
        const res = await fetch('http://localhost:5000/api/leads', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ payload: payload })
        });

        console.log(`Status: ${res.status}`);
        const text = await res.text();
        console.log("Response:", text);

    } catch (e) {
        console.error("Simulation Failed:", e);
    }
}

simulatePublishJsonFail();
