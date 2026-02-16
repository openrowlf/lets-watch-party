import { httpRouter } from "convex/server";
import { auth } from "./auth";

const http = httpRouter();

// Required for Convex Auth provider discovery and auth endpoints.
auth.addHttpRoutes(http);

http.route({
  path: "/health",
  method: "GET",
  handler: async () => new Response("OK"),
});

export default http;
