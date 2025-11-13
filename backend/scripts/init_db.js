/*
Initializes SQLite database with schema and seed data.
Run: node scripts/init_db.js
*/
const fs = require('fs');
const path = require('path');
const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
if (!fs.existsSync(path.dirname(dbPath))) fs.mkdirSync(path.dirname(dbPath), { recursive: true });
if (fs.existsSync(dbPath)) {
  console.log('Database already exists at', dbPath);
  process.exit(0);
}
const Database = require('better-sqlite3');
const db = new Database(dbPath);
const schema = `
CREATE TABLE users (id TEXT PRIMARY KEY, name TEXT, email TEXT UNIQUE, password_hash TEXT, created_at TEXT);
CREATE TABLE projects (id TEXT PRIMARY KEY, owner_id TEXT, title TEXT, description TEXT, category TEXT, start_date TEXT, end_date TEXT, lng REAL, lat REAL, visibility TEXT DEFAULT 'approximate', radius_meters INTEGER DEFAULT 300, status TEXT DEFAULT 'open', created_at TEXT);
CREATE TABLE joins (id TEXT PRIMARY KEY, project_id TEXT, user_id TEXT, role TEXT, status TEXT, contribution REAL, created_at TEXT);
CREATE TABLE messages (id TEXT PRIMARY KEY, project_id TEXT, sender_id TEXT, text TEXT, created_at TEXT);
`;
db.exec(schema);
const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');
(async () => {
  const pw = await bcrypt.hash('password', 10);
  const uid = uuidv4();
  db.prepare('INSERT INTO users (id, name, email, password_hash, created_at) VALUES (?,?,?,?,datetime("now"))').run(uid, 'Sam Example', 'sam@example.com', pw);
  const pid = uuidv4();
  db.prepare('INSERT INTO projects (id, owner_id, title, description, category, start_date, lng, lat, visibility, radius_meters, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,datetime("now"))')
    .run(pid, uid, 'Front yard mulch + edging', 'Mulch delivery Friday morning. Open to split delivery & help with edging.', 'landscaping', null, -106.6700, 52.1332, 'approximate', 300);
  console.log('DB initialized with sample user sam@example.com / password');
  process.exit(0);
})();
