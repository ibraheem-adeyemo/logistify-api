import { resolve } from "path";

export default {
  migrationsPath: resolve("migrations"),
  dbConnectionUri: process.env.MONGO_URI,
  autosync: true,
};
