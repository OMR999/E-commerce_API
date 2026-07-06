const winston = require("winston");

// Custom log format
const logFormat = winston.format.printf(
  ({ level, message, timestamp, stack }) => {
    return `${timestamp} [${level}]: ${stack || message}`;
  },
);

const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    winston.format.errors({ stack: true }), // captures stack traces
    logFormat,
  ),
  transports: [
    // Colorized, readable console output
    new winston.transports.Console({
      format: winston.format.combine(winston.format.colorize(), logFormat),
    }),

    // All logs → combined.log
    new winston.transports.File({ filename: "logs/combined.log" }),

    // Only errors → error.log
    new winston.transports.File({ filename: "logs/error.log", level: "error" }),
  ],
});

// Usage
module.exports = logger;
