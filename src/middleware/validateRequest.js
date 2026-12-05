export const validateRequest = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errorMessages = result.error.issues.map((issue) => issue.message);
      const error = errorMessages.join(", ");
      return res.status(400).json({ error });
    }

    //use the parsed data so coercions and defaults actually apply
    req.body = result.data;
    next();
  };
};

// Same idea for route params. No reassignment: Express manages req.params itself.
export const validateParams = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.params);

    if (!result.success) {
      const errorMessages = result.error.issues.map((issue) => issue.message);
      return res.status(400).json({ error: errorMessages.join(", ") });
    }

    next();
  };
};
