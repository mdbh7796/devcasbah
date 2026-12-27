function notFoundHandler(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, _next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Malformed JSON in request body.' });
  }
  if (err.status) {
    return res.status(err.status).json({ message: err.message });
  }
  if (err.code === 'P2025') {
    return res.status(404).json({ message: 'Resource not found.' });
  }
  if (err.code === 'P2002') {
    return res.status(409).json({ message: 'A record with that value already exists.' });
  }
  if (err.code === 'P2003') {
    return res.status(400).json({ message: 'Related record does not exist.' });
  }

  console.error('[error]', err);
  return res.status(500).json({ message: 'Something went wrong on our side.' });
}

module.exports = { notFoundHandler, errorHandler };
