import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const serverConfig = {
  port: 4000,
  dataDir: path.resolve(__dirname, "../data"),
  dataFile: path.resolve(__dirname, "../data/db.json"),
};
