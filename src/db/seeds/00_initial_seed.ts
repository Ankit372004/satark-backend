import type { Knex } from "knex";
import bcrypt from 'bcryptjs';

export async function seed(knex: Knex): Promise<void> {
    // Deletes ALL existing entries
    await knex("audit_logs").del();
    await knex("media").del();
    await knex("leads").del();
    await knex("users").del();
    await knex("units").del();

    // 1. Create Units
    // HQ
    const HQ_ID = "11111111-1111-1111-1111-111111111111"; // Static UUID for Reference
    const [hq] = await knex("units").insert({
        id: HQ_ID,
        name: "Delhi Police HQ",
        type: "HQ",
    }).returning("id");

    // Range
    const [ndRange] = await knex("units").insert({
        name: "New Delhi Range",
        type: "RANGE",
        parent_unit_id: hq.id
    }).returning("id");

    // District
    const [ndDistrict] = await knex("units").insert({
        name: "New Delhi District",
        type: "DISTRICT",
        parent_unit_id: ndRange.id
    }).returning("id");

    // Sub-Division
    const [chanakyapuriSubDiv] = await knex("units").insert({
        name: "Chanakyapuri Sub-Division",
        type: "SUB_DIVISION",
        parent_unit_id: ndDistrict.id
    }).returning("id");

    // Police Station
    const [psChanakyapuri] = await knex("units").insert({
        name: "PS Chanakyapuri",
        type: "POLICE_STATION",
        parent_unit_id: chanakyapuriSubDiv.id
    }).returning("id");

    // 2. Create Users
    const passwordHash = await require('bcryptjs').hash('password123', 10);

    // Spl CP (HQ)
    await knex("users").insert({
        name: "Spl CP Intelligence",
        email: "splcp@delhipolice.gov.in",
        password_hash: passwordHash,
        role: "SPL_CP",
        unit_id: hq.id
    });

    // DCP (District)
    await knex("users").insert({
        name: "DCP New Delhi",
        email: "dcp.newdelhi@delhipolice.gov.in",
        password_hash: passwordHash,
        role: "DCP",
        unit_id: ndDistrict.id
    });

    // SHO (PS)
    await knex("users").insert({
        name: "SHO Chanakyapuri",
        email: "sho.chanakyapuri@delhipolice.gov.in",
        password_hash: passwordHash,
        role: "SHO",
        unit_id: psChanakyapuri.id
    });
}
