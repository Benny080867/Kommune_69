function requireRole(allowedRoles) {
  return (req, res, next) => {
    const userRole = Number(req.user && req.user.role_id);

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({ message: "Du har ikke tilgang til denne ressursen" });
    }

    next();
  };
}

module.exports = { requireRole };
