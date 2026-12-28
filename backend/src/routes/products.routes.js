import { Router } from "express";
import {
  createProduct,
  deleteProduct,
  getProductById,
  listProducts,
  updateProduct
} from "../controllers/products.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const productsRoutes = Router();

productsRoutes.get("/", listProducts);
productsRoutes.get("/:id", getProductById);
productsRoutes.post("/", requireAuth, createProduct);
productsRoutes.patch("/:id", requireAuth, updateProduct);
productsRoutes.delete("/:id", requireAuth, deleteProduct);

export default productsRoutes;
