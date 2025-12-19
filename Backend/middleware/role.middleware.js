 const roleMiddleware = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "User not authenticated" });
      }

      const userRole = req.user.role;

      if (!allowedRoles.includes(userRole)) {
        return res
          .status(403)
          .json({ message: "Access denied: insufficient permissions" });
      }

      next();
    } catch (err) {
      console.error("ROLE MIDDLEWARE ERROR:", err);
      return res.status(500).json({ message: "Authorization failed" });
    }
  };
};

export default roleMiddleware;