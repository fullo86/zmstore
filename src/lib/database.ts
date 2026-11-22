import { Sequelize } from "sequelize";

const globalForDb = globalThis as unknown as { __ecommerceSequelize?: Sequelize };

function createSequelize() {
  return new Sequelize(
    process.env.DB_NAME || "ecommerce_db",
    process.env.DB_USER || "root",
    process.env.DB_PASSWORD || "",
    {
      host: process.env.DB_HOST || "127.0.0.1",
      port: Number(process.env.DB_PORT || 3306),
      dialect: "mysql",
      logging:
        process.env.NODE_ENV === "development" && process.env.DB_LOGGING === "true"
          ? (sql) => console.log(`[sql] ${sql}`)
          : false,
      pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
      dialectOptions: {
        charset: "utf8mb4",
        supportBigNumbers: true,
        bigNumberStrings: false,
        decimalNumbers: true,
      },
      define: {
        timestamps: true,
        underscored: true,
        charset: "utf8mb4",
        collate: "utf8mb4_unicode_ci",
      },
      timezone: "+07:00",
    },
  );
}

export const sequelize = globalForDb.__ecommerceSequelize ?? createSequelize();

if (process.env.NODE_ENV !== "production") {
  globalForDb.__ecommerceSequelize = sequelize;
}

export async function assertDatabaseConnection() {
  try {
    await sequelize.authenticate();
  } catch (error) {
    console.error("[database] Unable to connect to MySQL:", error);
    throw error;
  }
}
