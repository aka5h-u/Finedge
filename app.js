require("dotenv").config();
const express = require("express");
const { connectToDB } = require("./utils/db");
const usersRoute = require("./routes/user.route");
const transactionRoute = require("./routes/transactions.route");
const summaryRoute = require("./routes/summary.route");
const { logger } = require("./middlewares/logger.middleware");
const cors = require("cors");
const { rateLimit } = require("express-rate-limit");
const app = express();

app.use(logger);
app.use(
  cors({
    origin: [process.env.CORS_ORIGIN],
  }),
);

const globalLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  message: { error: "Too many requests, please try again later." },
  standardHeaders: "draft-8",
});

app.use(globalLimit);
app.use(express.json());
app.get("/health", (req, res) => {
  res.json({ message: "Server is ok" });
});

app.use("/users", usersRoute);
app.use("/transactions", transactionRoute);
app.use("/summary", summaryRoute);

connectToDB()
  .then(() => {
    app.listen(process.env.PORT, (err) => {
      if (err) {
        console.error("Failed to start server", err);
        return;
      }
      console.log(`Server listening on port: ${process.env.PORT}`);
    });
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
