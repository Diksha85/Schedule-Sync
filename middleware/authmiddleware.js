export const isAuthenticated = (req, res, next) => {
  if (req.session.user) next();
  else res.redirect("/"); 
};

export const isAdmin = (req, res, next) => {
  if (req.session.user && req.session.user.role === "admin") next();
  else res.status(403).send("Forbidden: Admins only");
};

export const isTeacher = (req, res, next) => {
  if (req.session.user && req.session.user.role === "teacher") next();
  else res.status(403).send("Forbidden: Teachers only");
};
