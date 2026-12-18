
function sendJson(res, statusCode, data, headers = {}) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    ...headers
  });

  res.end(JSON.stringify(data));
}

async function parseBody(req) {
  let body = "";

  for await (const chunk of req) {
    body += chunk;
  }

  let parsed;

  try {
    parsed = JSON.parse(body);
  } catch {
    const error = new Error("Invalid JSON");
    error.statusCode = 400;
    throw error;
  }

  if (
    parsed === null ||
    typeof parsed !== "object" ||
    Array.isArray(parsed)
  ) {
    const error = new Error("Body must be a JSON object");
    error.statusCode = 400;
    throw error;
  }

  return parsed;
}

module.exports = { sendJson, parseBody };
