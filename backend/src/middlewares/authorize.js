function authorize(...allowedRoleIds) {
  return (req, res, next) => {
    if (!req.user || !allowedRoleIds.includes(req.user.roleId)) {
      return res.status(403).json({ error: 'Nuk keni leje për këtë veprim.' });
    }
    next();
  };
}

module.exports = authorize;