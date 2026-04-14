const { Router } = require("express");
const transactionController = require("./transactionsController");

const router = Router();

router.get("/transactions", transactionController.list);
router.post("/transactions", transactionController.create);

module.exports = router;