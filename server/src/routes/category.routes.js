import Category from "../models/Category.js";
import { buildCrudRouter } from "../utils/crudFactory.js";

export default buildCrudRouter(Category, { searchableFields: ["name", "slug"] });
