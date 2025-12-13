const fs = require("fs");
const path = require("path");

const DB_PATH = path.join(__dirname, "db.json");

 function normalizeDb(db) {
   if (!db || typeof db !== "object") return { users: [], posts: [], activities: [] };
   if (!Array.isArray(db.users)) db.users = [];
   if (!Array.isArray(db.posts)) db.posts = [];
   if (!Array.isArray(db.activities)) db.activities = [];
   return db;
 }

function readDb() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      writeDb(normalizeDb(null));
    }

    const raw = fs.readFileSync(DB_PATH, "utf-8");
    return normalizeDb(JSON.parse(raw));
  } catch (e) {
    writeDb(normalizeDb(null));
    return normalizeDb(null);
  }
}

function writeDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

function getDb() {
  return readDb();
}

function updateDb(mutator) {
  const db = readDb();
  const result = mutator(db) ?? null;
  writeDb(db);
  return result;
}

module.exports = {
  getDb,
  updateDb,
};
