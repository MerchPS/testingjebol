import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cookie from "cookie";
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

    const user = users.find((u) => u.id === id);
    if (!user) {
      return res.status(401).json({ error: "User tidak ditemukan" });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: "Password salah" });
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "1h" });

    res.setHeader("Set-Cookie", cookie.serialize("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 3600,
      path: "/",
    }));

    return res.status(200).json({ message: "Login berhasil" });
  } catch (err) {
    console.error("=== LOGIN ERROR ===", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}