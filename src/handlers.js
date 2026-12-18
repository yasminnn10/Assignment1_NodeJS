
const crypto = require("crypto");
const { readAll, writeAll } = require("./storage");
const { validateMovie } = require("./validate");
const { sendJson, parseBody } = require("./utils");

const allowedFields = ["title", "genre", "year", "rating"];

function cleanMovie(data) {
  const movie = {};

  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      movie[field] = data[field];
    }
  }

  return movie;
}

// GET: Show all movies
async function getMovies(req, res, url) {
  let movies = await readAll();

  const genre = url.searchParams.get("genre");

  if (genre) {
    movies = movies.filter(
      movie => movie.genre.toLowerCase() === genre.toLowerCase()
    );
  }

  sendJson(res, 200, {
    count: movies.length,
    data: movies
  });
}

// GET: Show one movie
async function getMovie(req, res, id) {
  const movies = await readAll();
  const movie = movies.find(item => item.id === id);

  if (!movie) {
    return sendJson(res, 404, {
      error: { status: 404, message: "Movie not found" }
    });
  }

  sendJson(res, 200, { data: movie });
}

// POST: Create a movie
async function createMovie(req, res) {
  const body = await parseBody(req);
  const errors = validateMovie(body);

  if (errors.length > 0) {
    return sendJson(res, 400, {
      error: {
        status: 400,
        message: "Validation failed",
        details: errors
      }
    });
  }

  const movies = await readAll();
  const now = new Date().toISOString();

  const movie = {
    id: crypto.randomUUID(),
    ...cleanMovie(body),
    createdAt: now,
    updatedAt: now
  };

  movies.push(movie);
  await writeAll(movies);

  sendJson(res, 201, { data: movie }, {
    Location: `/api/movies/${movie.id}`
  });
}

// PUT: Replace a movie
async function replaceMovie(req, res, id) {
  const movies = await readAll();
  const index = movies.findIndex(item => item.id === id);

  if (index === -1) {
    return sendJson(res, 404, {
      error: { status: 404, message: "Movie not found" }
    });
  }

  const body = await parseBody(req);
  const errors = validateMovie(body);

  if (errors.length > 0) {
    return sendJson(res, 400, {
      error: {
        status: 400,
        message: "Validation failed",
        details: errors
      }
    });
  }

  const oldMovie = movies[index];

  const updatedMovie = {
    id: oldMovie.id,
    ...cleanMovie(body),
    createdAt: oldMovie.createdAt,
    updatedAt: new Date().toISOString()
  };

  movies[index] = updatedMovie;
  await writeAll(movies);

  sendJson(res, 200, { data: updatedMovie });
}

// PATCH: Update selected fields
async function updateMovie(req, res, id) {
  const movies = await readAll();
  const index = movies.findIndex(item => item.id === id);

  if (index === -1) {
    return sendJson(res, 404, {
      error: { status: 404, message: "Movie not found" }
    });
  }

  const body = await parseBody(req);
  const changes = cleanMovie(body);

  if (Object.keys(changes).length === 0) {
    return sendJson(res, 400, {
      error: {
        status: 400,
        message: "Validation failed",
        details: ["At least one valid movie field is required"]
      }
    });
  }

  const errors = validateMovie(changes, true);

  if (errors.length > 0) {
    return sendJson(res, 400, {
      error: {
        status: 400,
        message: "Validation failed",
        details: errors
      }
    });
  }

  const updatedMovie = {
    ...movies[index],
    ...changes,
    updatedAt: new Date().toISOString()
  };

  movies[index] = updatedMovie;
  await writeAll(movies);

  sendJson(res, 200, { data: updatedMovie });
}

// DELETE: Delete a movie
async function deleteMovie(req, res, id) {
  const movies = await readAll();
  const index = movies.findIndex(item => item.id === id);

  if (index === -1) {
    return sendJson(res, 404, {
      error: { status: 404, message: "Movie not found" }
    });
  }

  movies.splice(index, 1);
  await writeAll(movies);

  res.writeHead(204);
  res.end();
}

module.exports = {
  getMovies,
  getMovie,
  createMovie,
  replaceMovie,
  updateMovie,
  deleteMovie
};
