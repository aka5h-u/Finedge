const { writeToFile } = require("../utils/logger");

const logger = (req, res, next) => {
  const startTime = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - startTime;
    const logString = `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`;
    writeToFile(logString);

    console.log(logString);
  });
  next();
};

module.exports = { logger };
