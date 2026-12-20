const path = require("path");
const fs = require("fs");
const fsPromises = require("node:fs/promises");

const logDir = path.join(__dirname, "..", "logs");
const logPath = path.join(logDir, "access.log");
fs.mkdirSync(logDir, { recursive: true });
const writeToFile = (logString) => {
  fsPromises.appendFile(logPath, `${logString}\n`, "utf-8").catch((err) => {
    console.error(err.message);
  });
};

module.exports = { writeToFile };
