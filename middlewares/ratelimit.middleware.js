const { rateLimit } = require("express-rate-limit");

const globalLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  message: { error: "Too many requests, please try again later." },
  standardHeaders: "draft-8",
});

const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: { error: "Too many login attempts, please try again later." },
  standardHeaders: "draft-8",
  skipSuccessfulRequests: true,
});

const signupLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: { error: "Too many signup attempts, please try again later." },
  standardHeaders: "draft-8",
});

module.exports = { globalLimit, loginLimit, signupLimit };
