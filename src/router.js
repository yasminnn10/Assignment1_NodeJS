
const {
  getMovies,
  getMovie,
  createMovie,
  replaceMovie,
  updateMovie,
  deleteMovie
} = require("./handlers");

const API_PATH = "/api/movies";

async function router(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const method = req.method;
  const pathname = url.pathname;

  // Main information route
  if (pathname === "/") {
    if (method !== "GET") {
      return sendMethodNotAllowed(res, ["GET"]);
    }

    return sendJson(res, 200, {
      name: "Yasmina",
      group: "YOUR GROUP",
      variant: 2,
      resource: "Movies",
      endpoints: [
        "GET /api/movies",
        "GET /api/movies/:id",
        "POST /api/movies",
        "PUT /api/movies/:id",
        "PATCH /api/movies/:id",
        "DELETE /api/movies/:id"
      ]
    });
  }

  // All movies
  if (pathname === API_PATH) {
    if (method === "GET") {
      return getMovies(req, res, url);
    }

    if (method === "POST") {
      return createMovie(req, res);
    }

    return sendMethodNotAllowed(res, ["GET", "POST"]);
  }

  // One movie by ID
  const match = pathname.match(/^\/api\/movies\/([^/]+)$/);

  if (match) {
    const id = match[1];

    if (method === "GET") {
      return getMovie(req, res, id);
    }

    if (method === "PUT") {
      return replaceMovie(req, res, id);
    }

    if (method === "PATCH") {
      return updateMovie(req, res, id);
    }

    if (method === "DELETE") {
      return deleteMovie(req, res, id);
    }

    return sendMethodNotAllowed(
      res,
      ["GET", "PUT", "PATCH", "DELETE"]
    );
  }

  sendJson(res, 404, {
    error: {
      status: 404,
      message: "Route not found"
    }
  });
}

function sendMethodNotAllowed(res, allowedMethods) {
  const { sendJson } = require("./utils");

  sendJson(
    res,
    405,
    {
      error: {
        status: 405,
        message: "Method not allowed"
      }
    },
    { Allow: allowedMethods.join(", ") }
  );
}

const { sendJson } = require("./utils");

module.exports = router;
