
const http = require("http");
const router = require("./router");
const { sendJson } = require("./utils");

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
  const startTime = Date.now();
  const timestamp = new Date().toISOString();

  res.on("finish", () => {
    const duration = Date.now() - startTime;

    console.log(
      `[${timestamp}] ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`
    );
  });

  try {
    await router(req, res);
  } catch (error) {
    console.error("Server error:", error.message);

    if (!res.headersSent) {
      const status = error.statusCode || 500;

      if (status === 400) {
        sendJson(res, 400, {
          error: {
            status: 400,
            message: error.message
          }
        });
      } else {
        sendJson(res, 500, {
          error: {
            status: 500,
            message: "Internal server error"
          }
        });
      }
    } else {
      res.destroy();
    }
  }
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
