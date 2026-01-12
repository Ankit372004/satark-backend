import type { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
    const bnsCategories = [
        { id: "murder_bns", label: "Murder (Sec 101 BNS)", priority_weight: 5 },
        { id: "attempt_murder", label: "Attempt to Murder (Sec 109 BNS)", priority_weight: 5 },
        { id: "grievous_hurt", label: "Grievous Hurt (Sec 115 BNS)", priority_weight: 4 },
        { id: "kidnapping_bns", label: "Kidnapping & Abduction (Sec 137 BNS)", priority_weight: 5 },
        { id: "rape_bns", label: "Rape (Sec 63 BNS)", priority_weight: 5 },
        { id: "snatching", label: "Snatching (Sec 304 BNS)", priority_weight: 3 },
        { id: "robbery", label: "Robbery (Sec 309 BNS)", priority_weight: 4 },
        { id: "dacoity", label: "Dacoity (Sec 310 BNS)", priority_weight: 5 },
        { id: "theft_bns", label: "Theft (Sec 303 BNS)", priority_weight: 2 },
        { id: "burglary_bns", label: "Burglary (Sec 331 BNS)", priority_weight: 3 },
        { id: "extortion_bns", label: "Extortion (Sec 308 BNS)", priority_weight: 4 },
        { id: "organised_crime", label: "Organised Crime (Sec 111 BNS)", priority_weight: 5 },
        { id: "terrorist_act", label: "Terrorist Act (Sec 113 BNS)", priority_weight: 5 },
        { id: "cybercrime_bns", label: "Cybercrime (Sec 318 BNS)", priority_weight: 3 },
        { id: "financial_fraud_bns", label: "Financial Fraud (Sec 316 BNS)", priority_weight: 3 },
        { id: "drug_trafficking", label: "Drug Trafficking (NDPS)", priority_weight: 5 },
        { id: "crime_women", label: "Crimes against Women", priority_weight: 4 },
        { id: "crime_seniors", label: "Crimes against Senior Citizens", priority_weight: 4 },
        { id: "public_tranquillity", label: "Public Tranquillity Offences", priority_weight: 3 },
        { id: "economic_offences", label: "Economic Offences", priority_weight: 3 }
    ];

    for (const cat of bnsCategories) {
        await knex("lead_categories").insert(cat).onConflict("id").merge();
    }

    // Helper: Map by Label (since existing logic used name/label)
    const getCatId = (label: string): string => {
        const row = bnsCategories.find(c => c.label === label);
        return row ? row.id : (bnsCategories[0]?.id || 'other');
    };

    const unit = await knex("units").where({ type: 'POLICE_STATION' }).first();
    const unitId = unit ? unit.id : null;

    const mediaTypes = ['video', 'audio', 'photo', 'document', 'social_link'];
    const priorities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

    const newAppeals = [];

    for (let i = 1; i <= 50; i++) {
        const catIdx = Math.floor(Math.random() * bnsCategories.length);
        const catObj = bnsCategories[catIdx] ?? bnsCategories[0]!;
        const catName = catObj.label;
        const prio = priorities[Math.floor(Math.random() * priorities.length)] ?? 'LOW';
        const token = `BNS-50-${i.toString().padStart(3, '0')}`;
        const hasReward = Math.random() > 0.4;
        const mediaType = mediaTypes[Math.floor(Math.random() * mediaTypes.length)] ?? 'photo';

        const hashtags = [
            `#${(catName.split(' ')[0] ?? '').replace(/[^a-zA-Z]/g, '')}`,
            `#DelhiPolice`,
            `#BNS`,
            `#SafeDelhi`,
            `#CitizenIntelligence`
        ];
        if (hasReward) hashtags.push("#RewardActive");

        let description = `Public appeal for intelligence regarding a ${catName} case in Delhi. Case Ref: ${token}. Information provided will be treated with strict confidentiality. ${hashtags.join(' ')}. `;

        if (mediaType === 'video') description += "Attached #CCTV footage shows the suspect in the vicinity.";
        if (mediaType === 'audio') description += "Included #AudioIntercept contains vital voice evidence.";
        if (mediaType === 'document') description += "See #DigitalEvidence for transaction trails.";

        newAppeals.push({
            token,
            title: `Police Appeal: ${catName} - Ref# ${i}`,
            description,
            status: "SUBMITTED",
            priority: prio,
            location_data: JSON.stringify({
                lat: 28.5 + (Math.random() * 0.2),
                lng: 77.1 + (Math.random() * 0.2),
                address: `${['Dwarka', 'Rohini', 'Vasant Kunj', 'Karol Bagh', 'Southend'][Math.floor(Math.random() * 5)] ?? 'Delhi'}, Delhi`
            }),
            is_anonymous: false,
            assigned_unit_id: unitId,
            category_id: getCatId(catName),
            is_public: true,
            reward_amount: hasReward ? `₹${(Math.floor(Math.random() * 50) + 1) * 2000}` : null,
            created_at: new Date(Date.now() - Math.floor(Math.random() * 1000000000)),
            updated_at: new Date()
        });
    }

    // Insert appeals
    await knex("leads").insert(newAppeals).onConflict("token").merge();

    // Fetch the inserted IDs to add media
    const insertedLeads = await knex("leads").where('token', 'like', 'BNS-50-%').select('id', 'token');

    const mediaRecords = [];
    for (const lead of insertedLeads) {
        const type = mediaTypes[Math.floor(Math.random() * mediaTypes.length)] ?? 'photo';
        let path = "";
        let mType = "IMAGE";

        if (type === 'video') {
            path = "https://www.w3schools.com/html/mov_bbb.mp4";
            mType = "VIDEO";
        } else if (type === 'audio') {
            path = "https://www.w3schools.com/html/horse.mp3";
            mType = "AUDIO";
        } else if (type === 'document') {
            path = "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf";
            mType = "DOCUMENT";
        } else if (type === 'social_link') {
            path = "https://twitter.com/delhipolice/status/" + Math.floor(Math.random() * 1000000000);
            mType = "OTHER";
        } else {
            path = `https://picsum.photos/seed/${lead.token}/800/600`;
            mType = "IMAGE";
        }

        mediaRecords.push({
            lead_id: lead.id,
            file_path: path,
            file_type: mType,
            file_hash: 'BNS_HASH_' + lead.token,
            created_at: new Date(),
            updated_at: new Date()
        });
    }

    if (mediaRecords.length > 0) {
        await knex("media").insert(mediaRecords);
    }
}
