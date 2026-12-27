import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.DB_URL);

let db;

export const connectToMongoDB = async () => {
  try {
    await client.connect();

    db = client.db("digital-market");

    console.log("MongoDB connected successfully!");

    return db;
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    throw error;
  }
};

export const getDB = () => {
  if (!db) {
    throw new Error("Database is not connected");
  }

  return db;
};