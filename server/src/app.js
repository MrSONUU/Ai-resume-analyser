import { Buffer } from "node:buffer";
import {
  forgotPassword,
  getUserFromToken,
  loginUser,
  loginWithGoogle,
  logoutUser,
  registerUser,
} from "./services/authService.js";
import { analyzeResume } from "./services/analysisService.js";
import { getDashboardForUser, saveDashboardForUser } from "./services/dashboardService.js";
import { parseResumeFile } from "./services/resumeParserService.js";

function json(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS",
  });
  response.end(JSON.stringify(payload));
}

async function readBody(request) {
  const chunks = [];

  for await (const chunk of request) {
    chunks.push(chunk);
  }

  if (!chunks.length) {
    return {};
  }

  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function getBearerToken(request) {
  const authHeader = request.headers.authorization || "";
  return authHeader.startsWith("Bearer ")
    ? authHeader.slice("Bearer ".length)
    : "";
}

function getAuthedUser(request, response) {
  const token = getBearerToken(request);
  const user = getUserFromToken(token);

  if (!user) {
    json(response, 401, {
      ok: false,
      message: "Unauthorized",
    });
    return null;
  }

  return { token, user };
}

export async function handleRequest(request, response) {
  const { method, url } = request;

  if (method === "OPTIONS") {
    json(response, 204, {});
    return;
  }

  if (method === "GET" && url === "/api/health") {
    json(response, 200, { ok: true, service: "resume-analyzer-server" });
    return;
  }

  if (method === "POST" && url === "/api/auth/register") {
    const body = await readBody(request);
    const result = registerUser(body);
    json(response, result.status || 200, result);
    return;
  }

  if (method === "POST" && url === "/api/auth/login") {
    const body = await readBody(request);
    const result = loginUser(body);
    json(response, result.status || 200, result);
    return;
  }

  if (method === "POST" && url === "/api/auth/google") {
    const result = loginWithGoogle();
    json(response, 200, result);
    return;
  }

  if (method === "POST" && url === "/api/auth/forgot-password") {
    const body = await readBody(request);
    const result = forgotPassword(body.email || "");
    json(response, result.status || 200, result);
    return;
  }

  if (method === "GET" && url === "/api/auth/me") {
    const auth = getAuthedUser(request, response);
    if (!auth) {
      return;
    }

    json(response, 200, { ok: true, user: auth.user });
    return;
  }

  if (method === "POST" && url === "/api/auth/logout") {
    const token = getBearerToken(request);
    if (token) {
      logoutUser(token);
    }
    json(response, 200, { ok: true });
    return;
  }

  if (method === "POST" && url === "/api/resume/parse") {
    const auth = getAuthedUser(request, response);
    if (!auth) {
      return;
    }

    const body = await readBody(request);
    const result = await parseResumeFile(body);
    json(response, result.status || 200, result);
    return;
  }

  if (method === "POST" && url === "/api/analysis") {
    const auth = getAuthedUser(request, response);
    if (!auth) {
      return;
    }

    const body = await readBody(request);
    const analysis = analyzeResume(body.resumeText || "", body.jobDescription || "");
    json(response, 200, { ok: true, analysis });
    return;
  }

  if (method === "GET" && url === "/api/dashboard") {
    const auth = getAuthedUser(request, response);
    if (!auth) {
      return;
    }

    const dashboard = getDashboardForUser(auth.user.id);
    json(response, 200, { ok: true, dashboard });
    return;
  }

  if (method === "PUT" && url === "/api/dashboard") {
    const auth = getAuthedUser(request, response);
    if (!auth) {
      return;
    }

    const body = await readBody(request);
    const dashboard = saveDashboardForUser(auth.user.id, body);
    json(response, 200, { ok: true, dashboard });
    return;
  }

  json(response, 404, {
    ok: false,
    message: "Route not found",
  });
}
