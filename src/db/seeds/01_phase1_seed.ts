import type { Knex } from "knex";
import bcrypt from 'bcryptjs';

export async function seed(knex: Knex): Promise<void> {
    // 1. Categories
    await knex("lead_categories").del();
    await knex("lead_categories").insert([
        { id: "terrorism", label: "Terrorism", priority_weight: 5 },
        { id: "kidnapping", label: "Kidnappings / Missing", priority_weight: 4 },
        { id: "cyber", label: "Cyber Crime", priority_weight: 2 },
        { id: "organized", label: "Organized Crime", priority_weight: 3 },
        { id: "drugs", label: "Drug Rackets", priority_weight: 3 },
        { id: "laundering", label: "Money Laundering", priority_weight: 2 },
        { id: "corruption", label: "Corruption", priority_weight: 2 },
        { id: "parental_kidnapping", label: "Parental Kidnappings", priority_weight: 3 },
        { id: "trafficking", label: "Human Trafficking", priority_weight: 5 },
        { id: "info", label: "Seeking Information", priority_weight: 1 },
        { id: "other", label: "Other", priority_weight: 1 }
    ]);

    // Update existing users with username/rank if they exist (mock update)
    // Actually, getting IDs is hard. Let's just update based on email for the known seed users.

    const users = await knex("users").select("*");
    for (const user of users) {
        let updateData: any = {};
        if (user.role === 'SHO') {
            updateData.username = `sho_${user.unit_id.substring(0, 4)}`;
            updateData.rank = "Inspector";
            updateData.full_name = "Inspector Sharma";
        } else if (user.role === 'DCP') {
            updateData.username = `dcp_newdelhi`;
            updateData.rank = "DCP";
            updateData.full_name = "Vikram Singh, IPS";
        } else {
            updateData.username = `user_${user.id.substring(0, 4)}`;
            updateData.rank = "Constable";
            updateData.full_name = "Constable A";
        }
        await knex("users").where({ id: user.id }).update(updateData);
    }
}
