import http from "node:http";
import { serverConfig } from "./config.js";
import { ensureDatabase } from "./db/store.js";
import { handleRequest } from "./app.js";

ensureDatabase();

const server = http.createServer(async (request, response) => {
  try {
    await handleRequest(request, response);
  } catch (error) {
    response.writeHead(500, {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    });
    response.end(
      JSON.stringify({
        ok: false,
        message: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      }),
    );
  }
});

server.listen(serverConfig.port, () => {
  console.log(`Resume Analyzer server running on http://localhost:${serverConfig.port}`);
});
