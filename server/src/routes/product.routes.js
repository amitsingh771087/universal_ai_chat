import Product from "../models/Product.js";
import { buildCrudRouter } from "../utils/crudFactory.js";

export default buildCrudRouter(Product, { searchableFields: ["name", "sku", "brand"], populate: ["categoryId"] });
