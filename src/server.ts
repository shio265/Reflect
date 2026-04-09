import { Elysia } from "elysia";
import cluster from "node:cluster";
import process from "node:process";

const port = process.env.PORT || 3000;

const app = new Elysia()
  .get("/", () => "Elysia is running!")
  .listen(port);

if (cluster.isWorker && cluster.worker?.id === 1 && process.send) {
  process.send({
    type: "server:listening",
    hostname: app.server?.hostname,
    port: app.server?.port,
  });
}
