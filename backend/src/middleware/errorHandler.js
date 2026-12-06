function errorHandler(err, req, res, next) {
  console.error('[Error]', err.message);
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join(', ') });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'data';
    return res.status(409).json({ message: `Nilai ${field} sudah digunakan.` });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Format ID tidak valid.' });
  }
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ message: 'Ukuran file melebihi batas maksimal (10 MB).' });
  }
  const status = err.status || 500;
  res.status(status).json({
    message: err.message || 'Terjadi kesalahan pada server.',
  });
}

module.exports = errorHandler;
