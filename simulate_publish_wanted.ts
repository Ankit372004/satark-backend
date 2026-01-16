
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Helper to get __dirname in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function simulatePublish() {
    try {
        const form = new FormData();

        // Match Frontend Payload
        const payload = {
            incident_details: {
                title: "WANTED: Test Subject",
                description: "Test Description",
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
                charges: ["Theft", "Fraud"],
                warrant_number: "WRT-123",
                warrant_date: "01/01/2026", // Valid Date String
                sex: "Male",
                race: "Other",
                crime_description: "Robbed a bank"
            }
        };

        form.append('payload', JSON.stringify(payload));

        // Attach a dummy file
        const dummyPath = path.join(__dirname, 'test_image.jpg');
        // Ensure file exists or create it
        if (!fs.existsSync(dummyPath)) {
            fs.writeFileSync(dummyPath, 'fake image content');
        }
        form.append('evidence', fs.createReadStream(dummyPath));

        console.log("Sending Request...");
        const res = await fetch('http://localhost:5000/api/leads', {
            method: 'POST',
            body: form as any,
            // fetch automatically sets Content-Type/Boundary for FormData
        });

        console.log(`Status: ${res.status}`);
        const text = await res.text();
        console.log("Response:", text);

    } catch (e) {
        console.error("Simulation Failed:", e);
    }
}

simulatePublish();
