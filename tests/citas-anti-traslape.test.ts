import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Client } from "pg";
import { cleanScenario, createScenario, getClient, getConnectionString } from "./helpers/pg";

const HAS_DB = !!getConnectionString();

describe.skipIf(!HAS_DB)("constraints anti-traslape sobre citas", () => {
  let client: Client;
  let scenario: Awaited<ReturnType<typeof createScenario>>;

  beforeAll(async () => {
    client = await getClient();
    scenario = await createScenario(client);
  });

  afterAll(async () => {
    if (scenario) await cleanScenario(client, scenario);
    await client.end();
  });

  it("acepta una cita aislada", async () => {
    const res = await client.query(
      `insert into public.citas (paciente_id, empleado_id, servicio_id, fecha, hora_inicio, hora_fin)
       values ($1,$2,$3,'2026-12-15','08:00','08:30') returning id`,
      [scenario.pacId, scenario.empId, scenario.servId]
    );
    expect(res.rows[0].id).toBeTruthy();
  });

  it("bloquea una cita solapada al mismo empleado", async () => {
    await expect(
      client.query(
        `insert into public.citas (paciente_id, empleado_id, servicio_id, fecha, hora_inicio, hora_fin)
         values ($1,$2,$3,'2026-12-15','08:15','08:45')`,
        [scenario.pacId, scenario.empId, scenario.servId]
      )
    ).rejects.toMatchObject({ code: "23P01" }); // exclusion_violation
  });

  it("permite citas adyacentes sin solape (08:30-09:00 después de 08:00-08:30)", async () => {
    const res = await client.query(
      `insert into public.citas (paciente_id, empleado_id, servicio_id, fecha, hora_inicio, hora_fin)
       values ($1,$2,$3,'2026-12-15','08:30','09:00') returning id`,
      [scenario.pacId, scenario.empId, scenario.servId]
    );
    expect(res.rows[0].id).toBeTruthy();
  });

  it("libera el slot al cancelar y permite reusarlo", async () => {
    const ins = await client.query(
      `insert into public.citas (paciente_id, empleado_id, servicio_id, fecha, hora_inicio, hora_fin)
       values ($1,$2,$3,'2026-12-16','10:00','10:30') returning id`,
      [scenario.pacId, scenario.empId, scenario.servId]
    );
    const citaId = ins.rows[0].id as string;

    await expect(
      client.query(
        `insert into public.citas (paciente_id, empleado_id, servicio_id, fecha, hora_inicio, hora_fin)
         values ($1,$2,$3,'2026-12-16','10:15','10:45')`,
        [scenario.pacId, scenario.empId, scenario.servId]
      )
    ).rejects.toMatchObject({ code: "23P01" });

    await client.query(`update public.citas set estado='Cancelada' where id=$1`, [citaId]);

    const reuse = await client.query(
      `insert into public.citas (paciente_id, empleado_id, servicio_id, fecha, hora_inicio, hora_fin)
       values ($1,$2,$3,'2026-12-16','10:15','10:45') returning id`,
      [scenario.pacId, scenario.empId, scenario.servId]
    );
    expect(reuse.rows[0].id).toBeTruthy();
  });

  it("rechaza inserts concurrentes solapados — solo uno gana", async () => {
    const fecha = "2026-12-17";
    const inserts = [0, 1, 2].map((i) =>
      client.query(
        `insert into public.citas (paciente_id, empleado_id, servicio_id, fecha, hora_inicio, hora_fin)
         values ($1,$2,$3,$4,'11:00','11:30') returning id`,
        [scenario.pacId, scenario.empId, scenario.servId, fecha]
      )
    );
    const results = await Promise.allSettled(inserts);
    const okCount = results.filter((r) => r.status === "fulfilled").length;
    const failCount = results.filter((r) => r.status === "rejected").length;

    expect(okCount).toBe(1);
    expect(failCount).toBe(2);
    for (const r of results) {
      if (r.status === "rejected") {
        expect((r.reason as any).code).toBe("23P01");
      }
    }
  });

  it("slots_disponibles excluye horario ocupado", async () => {
    await client.query(
      `insert into public.horarios_empleado (empleado_id, dia_semana, hora_inicio, hora_fin)
       values ($1, extract(dow from date '2026-12-18')::int, '08:00', '12:00')
       on conflict do nothing`,
      [scenario.empId]
    );

    await client.query(
      `insert into public.citas (paciente_id, empleado_id, servicio_id, fecha, hora_inicio, hora_fin)
       values ($1,$2,$3,'2026-12-18','09:00','09:30')`,
      [scenario.pacId, scenario.empId, scenario.servId]
    );

    const { rows } = await client.query(
      `select hora_inicio from public.slots_disponibles($1,$2,'2026-12-18')`,
      [scenario.empId, scenario.servId]
    );
    const slots = rows.map((r: any) => r.hora_inicio);
    expect(slots).not.toContain("09:00:00");
    expect(slots).not.toContain("09:15:00");
  });
});
