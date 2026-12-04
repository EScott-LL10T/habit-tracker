const express = require("express");
const healthRouter = require("./health");

const router = express.Router();

router.use("/health", healthRouter);

// Future routes:
// router.use("/auth", authRouter);
// router.use("/habits", habitsRouter);

module.exports = router;
