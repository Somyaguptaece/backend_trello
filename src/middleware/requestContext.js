export function attachRequestContext(req, _res, next) {
  req.userId = process.env.DEFAULT_USER_ID || "seed-user-1";
  next();
}
