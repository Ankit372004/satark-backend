import type { Knex } from "knex";
import bcrypt from 'bcryptjs';

export async function seed(knex: Knex): Promise<void> {
    // 1. Categories
    await knex("lead_categories").del();
    await knex("lead_categories").insert([
        { name: "Theft / Burglary", priority_weight: 1 },
        { name: "Assault", priority_weight: 2 },
        { name: "Missing Person", priority_weight: 3 },
        { name: "Cyber Crime", priority_weight: 1 },
        { name: "Narcotics", priority_weight: 2 },
        { name: "Terrorism / Security Threat", priority_weight: 5 }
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
