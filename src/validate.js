
const currentYear = new Date().getFullYear();

function validateMovie(data, partial = false) {
  const errors = [];

  const requiredFields = ["title", "genre", "year", "rating"];

  if (!partial) {
    for (const field of requiredFields) {
      if (data[field] === undefined) {
        errors.push(`${field} is required`);
      }
    }
  }

  if ("title" in data) {
    if (typeof data.title !== "string" || data.title.trim() === "") {
      errors.push("title must be a non-empty string");
    }
  }

  if ("genre" in data) {
    if (typeof data.genre !== "string" || data.genre.trim() === "") {
      errors.push("genre must be a non-empty string");
    }
  }

  if ("year" in data) {
    if (
      !Number.isInteger(data.year) ||
      data.year < 1888 ||
      data.year > currentYear
    ) {
      errors.push(`year must be an integer from 1888 to ${currentYear}`);
    }
  }

  if ("rating" in data) {
    if (
      typeof data.rating !== "number" ||
      data.rating < 0 ||
      data.rating > 10
    ) {
      errors.push("rating must be a number from 0 to 10");
    }
  }

  return errors;
}

module.exports = { validateMovie };
