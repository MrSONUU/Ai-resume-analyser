import {
  clearCurrentUser,
  loadCurrentUser,
  loadDashboardState,
  loadUsers,
  saveCurrentUser,
  saveDashboardState,
  saveUsers,
} from "./storage";

const API_BASE = "http://localhost:4000/api";

const defaultResume = `Alex Morgan
Senior Software Engineer
alex.morgan.dev@email.com | linkedin.com/in/alexmorgan | github.com/alexmorgan

Professional Summary
Experienced software engineer with 7+ years of experience in full-stack development. Built responsive web applications using React and Node.js, led feature delivery across cross-functional teams, and improved performance for large-scale platforms serving 2M+ users.`;

const defaultJobDescription = `Senior Full Stack Engineer
We are looking for a results-driven engineer with strong experience in React, Node.js, TypeScript, RESTful APIs, AWS, Kubernetes, CI/CD, leadership, mentoring, code reviews, scalable systems, Agile/Scrum, GraphQL, and problem-solving.`;

const defaultDashboardState = {
  resumeText: defaultResume,
  jobDescriptionInput: defaultJobDescription,
  jobDescription: defaultJobDescription,
  uploadMessage: "Loaded sample resume. Upload a .txt or .md file to replace it.",
};

const fallbackSeedUsers = [
  {
    id: "local-demo-user",
    name: "Alex Morgan",
    email: "alex.morgan.dev@email.com",
    password: "ResumeIQ123",
    provider: "local",
    createdAt: new Date().toISOString(),
  },
];

async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    const error = new Error(
      "Cannot reach the local server. Falling back to browser-stored dev mode.",
    );
    error.code = "NETWORK_UNAVAILABLE";
    throw error;
  }

  const raw = await response.text();
  let payload = {};

  if (raw) {
    try {
      payload = JSON.parse(raw);
    } catch {
      throw new Error(
        response.ok ? "Server returned an invalid response." : raw || "Request failed",
      );
    }
  }

  if (!response.ok || payload.ok === false) {
    throw new Error(payload.message || "Request failed");
  }

  return payload;
}

function isNetworkError(error) {
  return error instanceof Error && error.code === "NETWORK_UNAVAILABLE";
}

function loadFallbackUsers() {
  const existing = loadUsers(fallbackSeedUsers);
  if (!existing.length) {
    saveUsers(fallbackSeedUsers);
    return fallbackSeedUsers;
  }
  return existing;
}

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    provider: user.provider || "local",
    createdAt: user.createdAt,
  };
}

function makeToken() {
  return `local-${Date.now()}`;
}

export async function registerAccount(payload) {
  try {
    return await request("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  } catch (error) {
    if (!isNetworkError(error)) {
      throw error;
    }

    const users = loadFallbackUsers();
    const normalizedEmail = payload.email.trim().toLowerCase();

    if (users.some((user) => user.email.toLowerCase() === normalizedEmail)) {
      throw new Error("An account with this email already exists.");
    }

    const user = {
      id: `local-${Date.now()}`,
      name: payload.name.trim(),
      email: payload.email.trim(),
      password: payload.password,
      provider: "local",
      createdAt: new Date().toISOString(),
    };

    saveUsers([...users, user]);
    return { ok: true, user: sanitizeUser(user), mode: "fallback" };
  }
}

export async function loginAccount(payload) {
  try {
    return await request("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  } catch (error) {
    if (!isNetworkError(error)) {
      throw error;
    }

    const users = loadFallbackUsers();
    const normalizedEmail = payload.email.trim().toLowerCase();
    const user = users.find(
      (item) =>
        item.email.toLowerCase() === normalizedEmail &&
        item.password === payload.password,
    );

    if (!user) {
      throw new Error("Invalid email or password.");
    }

    saveCurrentUser(sanitizeUser(user));
    return {
      ok: true,
      token: makeToken(),
      user: sanitizeUser(user),
      mode: "fallback",
    };
  }
}

export async function forgotPasswordRequest(payload) {
  try {
    return await request("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  } catch (error) {
    if (!isNetworkError(error)) {
      throw error;
    }

    const users = loadFallbackUsers();
    const user = users.find(
      (item) => item.email.toLowerCase() === payload.email.trim().toLowerCase(),
    );

    if (!user) {
      throw new Error("We could not find an account with that email address.");
    }

    return {
      ok: true,
      message: `Fallback dev mode: use "${user.password}" to sign in for ${user.email}.`,
      mode: "fallback",
    };
  }
}

export async function googleSignInRequest() {
  try {
    return await request("/auth/google", {
      method: "POST",
    });
  } catch (error) {
    if (!isNetworkError(error)) {
      throw error;
    }

    const user = sanitizeUser(loadFallbackUsers()[0]);
    saveCurrentUser(user);
    return {
      ok: true,
      token: makeToken(),
      user,
      mode: "fallback",
    };
  }
}

export async function getCurrentUser(token) {
  try {
    return await request("/auth/me", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch (error) {
    if (!isNetworkError(error)) {
      throw error;
    }

    const user = loadCurrentUser();
    if (!user) {
      throw new Error("Please sign in to access the dashboard.");
    }

    return { ok: true, user, mode: "fallback" };
  }
}

export async function logoutRequest(token) {
  try {
    return await request("/auth/logout", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch (error) {
    if (!isNetworkError(error)) {
      throw error;
    }

    clearCurrentUser();
    return { ok: true, mode: "fallback" };
  }
}

export async function getDashboardRequest(token) {
  try {
    return await request("/dashboard", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch (error) {
    if (!isNetworkError(error)) {
      throw error;
    }

    const user = loadCurrentUser();
    const dashboard = loadDashboardState(user?.email, defaultDashboardState);
    return { ok: true, dashboard, mode: "fallback" };
  }
}

export async function saveDashboardRequest(token, payload) {
  try {
    return await request("/dashboard", {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
  } catch (error) {
    if (!isNetworkError(error)) {
      throw error;
    }

    const user = loadCurrentUser();
    saveDashboardState(user?.email, payload);
    return { ok: true, dashboard: payload, mode: "fallback" };
  }
}

export async function getAnalysisRequest(token, payload) {
  return await request("/analysis", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}

export async function parseResumeFileRequest(token, file) {
  const lowerName = file.name.toLowerCase();
  const isPlainText = lowerName.endsWith(".txt") || lowerName.endsWith(".md");

  try {
    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    let binary = "";

    bytes.forEach((byte) => {
      binary += String.fromCharCode(byte);
    });

    return await request("/resume/parse", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        fileName: file.name,
        fileData: btoa(binary),
      }),
    });
  } catch (error) {
    if (!isNetworkError(error)) {
      throw error;
    }

    if (!isPlainText) {
      throw new Error(
        "PDF and DOCX parsing requires the local server. Start it with `npm run server`.",
      );
    }

    return {
      ok: true,
      text: await file.text(),
      extension: lowerName.endsWith(".md") ? ".md" : ".txt",
      mode: "fallback",
    };
  }
}
