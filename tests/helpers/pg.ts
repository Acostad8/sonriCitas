import { Client } from "pg";

export function getConnectionString() {
  return process.env.TEST_DATABASE_URL;
}

export async function getClient() {
  const cs = getConnectionString();
  if (!cs) throw new Error("TEST_DATABASE_URL no configurada.");
  const client = new Client({ connectionString: cs });
  await client.connect();
  return client;
}

export async function createScenario(client: Client) {
  const userEmp = (await client.query("select gen_random_uuid() as u")).rows[0].u as string;
  const userPac = (await client.query("select gen_random_uuid() as u")).rows[0].u as string;

  await client.query(
    `insert into auth.users (id, instance_id, email, encrypted_password, aud, role, created_at, updated_at)
     values
       ($1, '00000000-0000-0000-0000-000000000000', $2, '', 'authenticated', 'authenticated', now(), now()),
       ($3, '00000000-0000-0000-0000-000000000000', $4, '', 'authenticated', 'authenticated', now(), now())`,
    [userEmp, `emp-${userEmp}@test.local`, userPac, `pac-${userPac}@test.local`]
  );

  await client.query(
    `update public.profiles set rol='odontologo', nombre='Dr Test' where id=$1`,
    [userEmp]
  );
  await client.query(
    `update public.profiles set rol='paciente', nombre='Paciente Test' where id=$1`,
    [userPac]
  );

  const empRes = await client.query(
    `insert into public.empleados (profile_id, cargo) values ($1,'Odontólogo') returning id`,
    [userEmp]
  );
  const empId = empRes.rows[0].id as string;

  const pacRes = await client.query(
    `select id from public.pacientes where profile_id=$1`,
    [userPac]
  );
  const pacId = pacRes.rows[0].id as string;

  const servRes = await client.query(
    `select id from public.servicios where nombre='Consulta general' limit 1`
  );
  const servId = servRes.rows[0].id as string;

  await client.query(
    `insert into public.servicios_empleado (empleado_id, servicio_id) values ($1,$2)`,
    [empId, servId]
  );

  return { userEmp, userPac, empId, pacId, servId };
}

export async function cleanScenario(
  client: Client,
  s: Awaited<ReturnType<typeof createScenario>>
) {
  await client.query(`delete from public.citas where empleado_id=$1`, [s.empId]);
  await client.query(
    `delete from public.servicios_empleado where empleado_id=$1`,
    [s.empId]
  );
  await client.query(`delete from public.empleados where id=$1`, [s.empId]);
  await client.query(`delete from public.pacientes where id=$1`, [s.pacId]);
  await client.query(`delete from auth.users where id in ($1,$2)`, [s.userEmp, s.userPac]);
}
