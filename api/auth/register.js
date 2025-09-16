import bcrypt from "bcryptjs";
import fetch from "node-fetch";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { id, password } = req.body;
  if (!id || !password) {
    return res.status(400).json({ error: "ID and Password required" });
  }

  try {
    const usersRes = await fetch(`https://api.jsonbin.io/v3/b/${process.env.JSONBIN_USERS_BIN}`, {
      headers: {
        "X-Master-Key": process.env.JSONBIN_MASTER_KEY,
      },
    });
    const usersData = await usersRes.json();
    const users = usersData.record || [];

    const exists = users.find((u) => u.id === id);
    if (exists) {
      return res.status(409).json({ error: "User already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);
    users.push({ id, password: hashed });

    await fetch(`https://api.jsonbin.io/v3/b/${process.env.JSONBIN_USERS_BIN}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-Master-Key": process.env.JSONBIN_MASTER_KEY,
      },
      body: JSON.stringify(users),
    });

    return res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    console.error("=== REGISTER ERROR ===", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}