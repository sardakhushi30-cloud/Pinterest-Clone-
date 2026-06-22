import dns from "dns";
import mongoose from "mongoose";
import dotenv from "dotenv";

dns.setServers(["8.8.8.8", "1.1.1.1"]);
console.log("dns.getServers():", dns.getServers());

dotenv.config();

console.log("MONGO_URL:", process.env.MONGO_URL);

async function test() {
  try {
    console.log("Connecting...");
    await mongoose.connect(process.env.MONGO_URL, {
      dbName: "pinterest",
    });
    console.log("Success!");
  } catch (err) {
    console.error("Failed:", err);
  } finally {
    await mongoose.disconnect();
  }
}

test();
