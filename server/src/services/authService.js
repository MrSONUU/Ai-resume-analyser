import { readDatabase, writeDatabase } from "../db/store.js";
import { createId, createToken, hashPassword, verifyPassword } from "../utils/crypto.js";

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    provider: user.provider,
    createdAt: user.createdAt,
  };
}

function createSession(db, userId) {
  const token = createToken();
  db.sessions = db.sessions.filter((session) => session.userId !== userId);
  db.sessions.push({
    token,
    userId,
    createdAt: new Date().toISOString(),
  });
  return token;
}

export function registerUser({ name, email, password }) {
  const db = readDatabase();
  const normalizedEmail = email.trim().toLowerCase();

  if (db.users.some((user) => user.email.toLowerCase() === normalizedEmail)) {
    return {
      ok: false,
      status: 409,
      message: "An account with this email already exists.",
    };
  }

  const { passwordHash, salt } = hashPassword(password);
  const user = {
    id: createId(),
    name: name.trim(),
    email: email.trim(),
    passwordHash,
    salt,
    provider: "local",
    createdAt: new Date().toISOString(),
  };

  db.users.push(user);
  writeDatabase(db);

  return {
    ok: true,
    user: sanitizeUser(user),
  };
}

export function loginUser({ email, password }) {
  const db = readDatabase();
  const normalizedEmail = email.trim().toLowerCase();
  const user = db.users.find(
    (item) => item.email.toLowerCase() === normalizedEmail,
  );

  if (!user || !verifyPassword(password, user.passwordHash, user.salt)) {
    return {
      ok: false,
      status: 401,
      message: "Invalid email or password.",
    };
  }

  const token = createSession(db, user.id);
  writeDatabase(db);

  return {
    ok: true,
    token,
    user: sanitizeUser(user),
  };
}

export function loginWithGoogle() {
  const db = readDatabase();
  let user = db.users.find(
    (item) => item.email.toLowerCase() === "alex.morgan.dev@email.com",
  );

  if (!user) {
    const { passwordHash, salt } = hashPassword("ResumeIQ123");
    user = {
      id: createId(),
      name: "Alex Morgan",
      email: "alex.morgan.dev@email.com",
      passwordHash,
      salt,
      provider: "google",
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
  }

  const token = createSession(db, user.id);
  writeDatabase(db);

  return {
    ok: true,
    token,
    user: sanitizeUser(user),
  };
}

export function getUserFromToken(token) {
  if (!token) {
    return null;
  }

  const db = readDatabase();
  const session = db.sessions.find((item) => item.token === token);
  if (!session) {
    return null;
  }

  const user = db.users.find((item) => item.id === session.userId);
  return user ? sanitizeUser(user) : null;
}

export function logoutUser(token) {
  const db = readDatabase();
  db.sessions = db.sessions.filter((session) => session.token !== token);
  writeDatabase(db);
}

export function forgotPassword(email) {
  const db = readDatabase();
  const normalizedEmail = email.trim().toLowerCase();
  const user = db.users.find(
    (item) => item.email.toLowerCase() === normalizedEmail,
  );

  if (!user) {
    return {
      ok: false,
      status: 404,
      message: "We could not find an account with that email address.",
    };
  }

  return {
    ok: true,
    message: `Password reset is simulated in local mode for ${user.email}.`,
  };
}
