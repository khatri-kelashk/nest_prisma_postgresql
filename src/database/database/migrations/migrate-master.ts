import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Pool } from 'pg';
import * as dotenv from 'dotenv';

dotenv.config();

async function runMasterMigrations() {
  const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  });

  const db = drizzle(pool);

  console.log('Running master database migrations...');

  await migrate(db, {
    migrationsFolder: './drizzle/master-migrations',
  });

  console.log('Master migrations completed successfully!');

  await pool.end();
}

runMasterMigrations().catch((error) => {
  console.error('Migration failed:', error);
  process.exit(1);
});