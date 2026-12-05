import "dotenv/config";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import contractJson from "../prisma/contract.json" with { type: "json" };

const contract = contractFromJson(contractJson);

const db = postgres({
  contract,
  url: process.env.DATABASE_URL,
});

const connectDB = async () => {
  try {
    await db.connect();
    console.log("DB Connected via Prisma");
  } catch (error) {
    console.error("Database connection error: ", error.message);
    process.exit(1);
  }
};

const disconnectDB = async () => {
  await db.close();
};

export { db, connectDB, disconnectDB };
