import jwt from "jsonwebtoken";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { readTextWithFallback, writeTextWithFallback } from "./localStoreFallback";

const JWT_SECRET = process.env.JWT_SECRET || "moroccan_crafts_secret_key_2026_xyz";
const USERS_FILE = path.resolve(process.cwd(), "backend/users.json");
const FALLBACK_KEY = "users.json";

export function hashPassword(password, salt) {
  return crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
}

export function generateSalt() {
  return crypto.randomBytes(16).toString("hex");
}

export function getUsers() {
  try {
    const readRes = readTextWithFallback(USERS_FILE, FALLBACK_KEY);
    if (!readRes) return [];
    return JSON.parse(readRes.text);
  } catch (err) {
    console.error("Error reading users file:", err);
    return [];
  }
}

export function saveUsers(users) {
  try {
    writeTextWithFallback(USERS_FILE, FALLBACK_KEY, JSON.stringify(users, null, 2), "utf8");
    return true;
  } catch (err) {
    console.error("Error writing users file:", err);
    return false;
  }
}

export function signToken(user) {
  return jwt.sign(
    { username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return null;
  }
}

export function authenticateRequest(req) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return null;
    }
    const token = authHeader.split(" ")[1];
    return verifyToken(token);
  } catch (err) {
    return null;
  }
}
