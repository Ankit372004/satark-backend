
async function deleteTrafficAdvisory() {
    console.log("🚀 deleting 'Traffic Advisory' Leads...");

    try {
        // 1. Login (Officer)
        const loginRes = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'splcp@delhipolice.gov.in', password: 'password123' })
        });

        if (!loginRes.ok) throw new Error("Login failed");
        const { token } = await loginRes.json();

        // 2. Fetch Internal Leads
        const leadsRes = await fetch('http://localhost:5000/api/leads/internal-leads?status=ALERT', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const result = await leadsRes.json();

        // Handle both formats (Array or Object)
        const leads = Array.isArray(result) ? result : result.leads;

        if (!leads) {
            console.error("❌ No leads array found in response");
            console.log("Response:", JSON.stringify(result, null, 2));
            return;
        }

        // Filter: match "ALERT: Traffic Advisory" AND "Traffic Advisory: Republic Day Rehearsal" 
        // User asked to "remove traffic advisory". Safest to remove both as they seem to test/seed data crowding the view.
        const trafficLeads = leads.filter(l =>
            l.title === "ALERT: Traffic Advisory" ||
            l.title === "Traffic Advisory: Republic Day Rehearsal"
        );

        if (trafficLeads.length === 0) {
            console.log("ℹ️ No 'Traffic Advisory' leads found.");
            return;
        }

        console.log(`Found ${trafficLeads.length} leads to delete.`);

        for (const lead of trafficLeads) {
            // UNPUBLISH Action (Soft Delete / Close)
            const res = await fetch(`http://localhost:5000/api/leads/${lead.id}/status`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ status: 'UNPUBLISH' })
            });

            if (res.ok) {
                console.log(`✅ Closed Lead: ${lead.title} (${lead.id})`);
            } else {
                console.error(`❌ Failed to update ${lead.id}`);
            }
        }

    } catch (error) {
        console.error("❌ Execution Error:", error);
    }
}

deleteTrafficAdvisory();
