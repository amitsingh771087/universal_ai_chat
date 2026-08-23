import Customer from "../models/Customer.js";
import { buildCrudRouter } from "../utils/crudFactory.js";

export default buildCrudRouter(Customer, { searchableFields: ["firstName", "lastName", "email", "phone"] });
