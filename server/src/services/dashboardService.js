import { getDefaultDashboardState, readDatabase, writeDatabase } from "../db/store.js";
import { createId } from "../utils/crypto.js";

export function getDashboardForUser(userId) {
  const db = readDatabase();
  let dashboard = db.dashboards.find((item) => item.userId === userId);

  if (!dashboard) {
    dashboard = {
      id: createId(),
      userId,
      ...getDefaultDashboardState(),
      updatedAt: new Date().toISOString(),
    };
    db.dashboards.push(dashboard);
    writeDatabase(db);
  }

  return dashboard;
}

export function saveDashboardForUser(userId, payload) {
  const db = readDatabase();
  const index = db.dashboards.findIndex((item) => item.userId === userId);
  const nextDashboard = {
    ...(index >= 0 ? db.dashboards[index] : { id: createId(), userId }),
    resumeText: payload.resumeText,
    jobDescriptionInput: payload.jobDescriptionInput,
    jobDescription: payload.jobDescription,
    uploadMessage: payload.uploadMessage,
    updatedAt: new Date().toISOString(),
  };

  if (index >= 0) {
    db.dashboards[index] = nextDashboard;
  } else {
    db.dashboards.push(nextDashboard);
  }

  writeDatabase(db);
  return nextDashboard;
}
