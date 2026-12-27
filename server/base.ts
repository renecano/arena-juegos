import { Pool } from 'pg'
import { attachDatabasePool } from '@vercel/functions'

/** Base de datos (Postgres; en vivo, el plan gratis de Neon). Es opcional: sin ella el progreso sigue viviendo en la ficha firmada del navegador.
 *  Neon gratis se duerme a los 5 minutos sin consultas y da unas 100 horas de cómputo al mes: aquí nunca se pregunta con reloj. */
const URL_B = process.env.DATABASE_URL || process.env.POSTGRES_URL || ''
const pool = URL_B ? new Pool({ connectionString: URL_B.replace('sslmode=require', 'sslmode=verify-full'), max: 4, idleTimeoutMillis: 5000, connectionTimeoutMillis: 6000, query_timeout: 8000 }) : null
if (pool) { pool.on('error', e => console.error('base', e.message)); attachDatabasePool(pool) }
export const hayBase = !!pool

const TABLAS = `
create table if not exists perfiles (id text primary key, datos jsonb not null, rev int not null, unido text, creado timestamptz not null default now(), visto timestamptz not null default now());
create table if not exists cuentas (usuario text primary key, perfil text not null unique, clave text not null, recupera text not null, fallos int not null default 0, hasta timestamptz, creada timestamptz not null default now());
create table if not exists puntos (tabla text not null, id text not null, v double precision not null, vence timestamptz, primary key (tabla, id));
create index if not exists puntos_top on puntos (tabla, v desc);
create index if not exists puntos_id on puntos (id);
create table if not exists salud (id bigserial primary key, t timestamptz not null default now(), datos jsonb not null);`
let lista: Promise<void> | null = null
const prepara = async () => {
  const c = await pool!.connect()
  try {
    if (!(await c.query(`select to_regclass('salud') x`)).rows[0].x) await c.query(`begin; select pg_advisory_xact_lock(7201); ${TABLAS} commit;`)
    else await c.query('delete from puntos where vence < now()')
  } catch (e) { await c.query('rollback').catch(() => {}); throw e } finally { c.release() }
}
/** Si la base falla (o se acabó la cuota del mes) se deja de insistir un rato, para que el juego no se trabe esperándola. */
let pausa = 0
export const consulta = async <T = any>(sql: string, v: unknown[] = []): Promise<T[]> => {
  if (!pool || Date.now() < pausa) throw new Error('sin base')
  try { await (lista ??= prepara()); return (await pool.query(sql, v)).rows as T[] }
  catch (e) { const cod = (e as { code?: string }).code ?? ''; if (!/^(22|23|42)/.test(cod)) { lista = null; pausa = Date.now() + 15e3 } console.error('base', cod, (e as Error).message); throw e }
}
