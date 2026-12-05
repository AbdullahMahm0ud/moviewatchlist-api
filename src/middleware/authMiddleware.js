import jwt from "jsonwebtoken";
import { db } from "../config/db.js";

const readToken = (req) => {
  const header = req.headers.authorization;
  if (header && header.startsWith("Bearer")) {
    return header.split(" ")[1];
  }

  const cookie = req.headers.cookie;
  if (!cookie) return null;

  const entry = cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("jwt="));

  return entry ? decodeURIComponent(entry.slice("jwt=".length)) : null;
};

export const authMiddleware = async (req, res, next) => {
  const token = readToken(req);

  if (!token) {
    return res.status(401).json({ error: "Not authorized, no token provided" });
  }

  let decoded;
  try {
    //Verify token validity and extract the user ID
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ error: "Not authorized, Token failed" });
  }

  try {
    const user = await db.orm.public.User.where({ id: decoded.id }).first();

    if (!user) {
      return res.status(401).json({ error: "User no longer exists" });
    }

    req.user = user;
    next();
  } catch (err) {
    console.error("Auth middleware error:", err.message);
    return res.status(500).json({ error: "Could not verify the user" });
  }
};
