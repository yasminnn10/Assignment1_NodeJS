
const fs = require("fs/promises");
const path = require("path");

const DATA_FILE = path.join(__dirname, "../data/movies.json");

async function readAll() {
  try {
    const content = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(content);
  } catch (error) {
    if (error.code === "ENOENT") {
      await fs.writeFile(DATA_FILE, "[]", "utf-8");
      return [];
    }

    throw error;
  }
}

async function writeAll(movies) {
  await fs.writeFile(
    DATA_FILE,
    JSON.stringify(movies, null, 2),
    "utf-8"
  );
}

module.exports = { readAll, writeAll };
