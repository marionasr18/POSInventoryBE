const { Router } = require("express");
const productController = require("./productController");

const router = Router();

router.get("/products", productController.list);
router.post("/addProducts", productController.create);
router.put("/products/:id", productController.update);
router.patch("/products/:id", productController.update);
router.delete("/products/:id", productController.remove);

module.exports = router;
