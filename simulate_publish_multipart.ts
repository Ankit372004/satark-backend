
import { Blob } from 'buffer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function simulateMultipart() {
    try {
        const formData = new FormData();

        const payload = {
            incident_details: {
                title: "WANTED: Multipart Subject",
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
                charges: ["Theft"],
                sex: "Male"
            }
        };

        // Note: 'payload' field is expected to be a JSON string by controller
        formData.append('payload', JSON.stringify(payload));

        // Create dummy file
        const dummyPath = path.join(__dirname, 'test_img.jpg');
        if (!fs.existsSync(dummyPath)) {
            fs.writeFileSync(dummyPath, 'fake image bytes');
        }

        const fileBuffer = fs.readFileSync(dummyPath);
        const blob = new Blob([fileBuffer], { type: 'image/jpeg' });

        formData.append('evidence', blob, 'test_img.jpg');

        console.log("Sending Multipart Request...");
        const res = await fetch('http://localhost:5000/api/leads', {
            method: 'POST',
            body: formData
        });

        console.log(`Status: ${res.status}`);
        const text = await res.text();
        console.log("Response:", text);

    } catch (e) {
        console.error("Simulation Failed:", e);
    }
}

simulateMultipart();
