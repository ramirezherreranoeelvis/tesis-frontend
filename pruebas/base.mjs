/* La base de datos en memoria con el SQL real del proyecto. La usan el servidor de prueba y las pruebas automáticas. */
import { PGlite } from '@electric-sql/pglite'
import { readFileSync, readdirSync } from 'node:fs'

const CARPETA = new URL('../../supabase/migrations/', import.meta.url)

export async function crearBase({ hasta = '9' } = {}) {
  const db = new PGlite()
  /* Lo mínimo que Supabase trae hecho antes de correr nuestro SQL: roles, cuentas y archivos. */
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls; create role supabase_auth_admin; create role duena superuser;
    grant anon, authenticated, service_role to duena; alter schema public owner to duena; grant usage on schema public to anon, authenticated, service_role;
    alter default privileges for role duena in schema public grant all on tables to anon, authenticated, service_role;
    alter default privileges for role duena in schema public grant execute on functions to anon, authenticated, service_role;
    create schema auth authorization duena; create schema storage authorization duena; set role duena;
    create table auth.users (id uuid primary key default gen_random_uuid(), email text unique, raw_user_meta_data jsonb default '{}');
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth, storage to anon, authenticated, supabase_auth_admin; grant insert, select on auth.users to supabase_auth_admin;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid default gen_random_uuid(), bucket_id text, name text, unique (bucket_id, name)); alter table storage.objects enable row level security;
    grant select, insert, update, delete on storage.objects to authenticated, anon; create publication supabase_realtime;`)
  for (const archivo of readdirSync(CARPETA).filter(n => n.endsWith('.sql') && n < hasta).sort()) await db.exec(readFileSync(new URL(archivo, CARPETA), 'utf8'))
  await db.exec('reset role')
  return db
}

/* Hace algo como una persona concreta, con sus permisos. Sin usuario: alguien que no ha entrado. */
export const actuar = (db, usuario, hacer) => db.transaction(async tx => {
  await tx.exec(`set local role ${usuario ? 'authenticated' : 'anon'}`)
  await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [usuario ?? ''])
  return hacer(tx)
})
