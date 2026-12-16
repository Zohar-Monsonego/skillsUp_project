// Owner: Dev A (א)
// Every error goes back to the client in the same shape: { message }
// In a controller: const err = new Error('Wrong join code'); err.status = 404; throw err;
// Express 5 also catches errors thrown inside async controllers.

export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Turns errors from libraries (Mongoose, express.json, JWT, multer) into { status, message }.
function describe(err) {
  // Mongoose: a required field is missing or a value is not allowed
  if (err.name === 'ValidationError' && err.errors) {
    const message = Object.values(err.errors).map((e) => e.message).join(', ');
    return { status: 400, message };
  }
  // Mongoose: an id in the URL is not a valid ObjectId
  if (err.name === 'CastError') {
    return { status: 400, message: `Invalid ${err.path}: ${err.value}` };
  }
  // MongoDB: a unique field already exists, e.g. an email that is taken
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'value';
    return { status: 409, message: `This ${field} is already in use` };
  }
  // express.json: the request body is not valid JSON
  if (err.type === 'entity.parse.failed') {
    return { status: 400, message: 'The request body is not valid JSON' };
  }
  // jsonwebtoken: the token is wrong or expired
  if (err.name === 'TokenExpiredError') {
    return { status: 401, message: 'Your session has expired, please log in again' };
  }
  if (err.name === 'JsonWebTokenError') {
    return { status: 401, message: 'Please log in again' };
  }
  // multer: file too big, wrong field name and so on
  if (err.name === 'MulterError') {
    return { status: 400, message: err.message };
  }

  const status = err.status || err.statusCode || 500;
  return { status, message: err.message };
}

// Express recognises an error handler by its four parameters, so keep `next`.
export function errorHandler(err, req, res, next) {
  // The response already started, so Express has to close it
  if (res.headersSent) return next(err);

  const { status, message } = describe(err);

  // Server bugs are logged in the terminal, and the client gets a general message
  if (status >= 500) {
    console.error(err);
    return res.status(status).json({ message: 'Something went wrong, please try again' });
  }

  res.status(status).json({ message: message || 'Something went wrong' });
}
