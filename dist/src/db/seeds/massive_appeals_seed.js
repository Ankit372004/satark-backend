export async function seed(knex) {
    const bnsCategories = [
        { name: "Murder (Sec 101 BNS)", priority_weight: 5 },
        { name: "Attempt to Murder (Sec 109 BNS)", priority_weight: 5 },
        { name: "Grievous Hurt (Sec 115 BNS)", priority_weight: 4 },
        { name: "Kidnapping & Abduction (Sec 137 BNS)", priority_weight: 5 },
        { name: "Rape (Sec 63 BNS)", priority_weight: 5 },
        { name: "Snatching (Sec 304 BNS)", priority_weight: 3 },
        { name: "Robbery (Sec 309 BNS)", priority_weight: 4 },
        { name: "Dacoity (Sec 310 BNS)", priority_weight: 5 },
        { name: "Theft (Sec 303 BNS)", priority_weight: 2 },
        { name: "Burglary (Sec 331 BNS)", priority_weight: 3 },
        { name: "Extortion (Sec 308 BNS)", priority_weight: 4 },
        { name: "Organised Crime (Sec 111 BNS)", priority_weight: 5 },
        { name: "Terrorist Act (Sec 113 BNS)", priority_weight: 5 },
        { name: "Cybercrime (Sec 318 BNS)", priority_weight: 3 },
        { name: "Financial Fraud (Sec 316 BNS)", priority_weight: 3 },
        { name: "Drug Trafficking (NDPS)", priority_weight: 5 },
        { name: "Crimes against Women", priority_weight: 4 },
        { name: "Crimes against Senior Citizens", priority_weight: 4 },
        { name: "Public Tranquillity Offences", priority_weight: 3 },
        { name: "Economic Offences", priority_weight: 3 }
    ];
    for (const cat of bnsCategories) {
        await knex("lead_categories").insert(cat).onConflict("name").merge();
    }
    const categoryRows = await knex("lead_categories").select("id", "name");
    const getCatId = (name) => {
        const row = categoryRows.find(c => c.name === name);
        return row ? row.id : (categoryRows[0]?.id || 1);
    };
    const unit = await knex("units").where({ type: 'POLICE_STATION' }).first();
    const unitId = unit ? unit.id : null;
    const mediaTypes = ['video', 'audio', 'photo', 'document', 'social_link'];
    const priorities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
    const newAppeals = [];
    for (let i = 1; i <= 50; i++) {
        const catIdx = Math.floor(Math.random() * bnsCategories.length);
        const catObj = bnsCategories[catIdx] ?? bnsCategories[0];
        const catName = catObj.name;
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
        if (hasReward)
            hashtags.push("#RewardActive");
        let description = `Public appeal for intelligence regarding a ${catName} case in Delhi. Case Ref: ${token}. Information provided will be treated with strict confidentiality. ${hashtags.join(' ')}. `;
        if (mediaType === 'video')
            description += "Attached #CCTV footage shows the suspect in the vicinity.";
        if (mediaType === 'audio')
            description += "Included #AudioIntercept contains vital voice evidence.";
        if (mediaType === 'document')
            description += "See #DigitalEvidence for transaction trails.";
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
        }
        else if (type === 'audio') {
            path = "https://www.w3schools.com/html/horse.mp3";
            mType = "AUDIO";
        }
        else if (type === 'document') {
            path = "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf";
            mType = "DOCUMENT";
        }
        else if (type === 'social_link') {
            path = "https://twitter.com/delhipolice/status/" + Math.floor(Math.random() * 1000000000);
            mType = "OTHER";
        }
        else {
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
//# sourceMappingURL=massive_appeals_seed.js.map