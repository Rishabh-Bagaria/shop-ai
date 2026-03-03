import crypto from 'crypto';

export function requestId(req, res, next) {
  const headerValue = req.header('x-request-id');
  const id = headerValue || crypto.randomUUID();

  req.requestId = id;
  res.setHeader('x-request-id', id);
  next();
}
