import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import path from 'path';
import fs from 'fs';

const DB_PATH = path.join(process.cwd(), 'data', 'resume-optimizer.db');
const dataDir = path.join(process.cwd(), 'data');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const sqlite = new Database(DB_PATH);
const db = drizzle(sqlite);

// Run migrations
migrate(db, {
  migrationsFolder: path.join(__dirname, 'migrations'),
});

console.log('✅ Database migrated successfully');
process.exit(0);
