const { Router } = require("express");
const healthController = require("./healthController");

const router = Router();

router.get("/health", healthController.check);

module.exports = router;
