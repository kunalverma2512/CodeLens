export const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

const formatIssues = (issues = []) =>
  issues.map((issue) => ({
    field: Array.isArray(issue.path) ? issue.path.join(".") : "",
    message: issue.message,
  }));

const sendValidationError = (res, result, defaultMessage = "Validation failed") => {
  const errors = formatIssues(result.error?.issues);
  return res.status(400).json({
    success: false,
    code: "VALIDATION_ERROR",
    message: errors[0]?.message || defaultMessage,
    errors,
  });
};

export const validateBody =
  (schema, { defaultMessage = "Validation failed" } = {}) =>
  (req, res, next) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      return sendValidationError(res, result, defaultMessage);
    }
    req.body = result.data;
    req.validatedData = result.data;
    return next();
  };

export const validateQuery =
  (schema, { defaultMessage = "Validation failed" } = {}) =>
  (req, res, next) => {
    const result = schema.safeParse(req.query ?? {});
    if (!result.success) {
      return sendValidationError(res, result, defaultMessage);
    }
    req.validatedQuery = result.data;
    return next();
  };

export const validateParams =
  (schema, { defaultMessage = "Validation failed" } = {}) =>
  (req, res, next) => {
    const result = schema.safeParse(req.params ?? {});
    if (!result.success) {
      return sendValidationError(res, result, defaultMessage);
    }
    req.params = { ...req.params, ...result.data };
    return next();
  };

export const validateObjectIdParam =
  (paramName = "id", label = "ID") =>
  (req, res, next) => {
    const value = req.params?.[paramName];
    if (typeof value !== "string" || !OBJECT_ID_REGEX.test(value)) {
      return res.status(400).json({
        success: false,
        code: "INVALID_ID",
        message: `Invalid ${label} format.`,
      });
    }
    return next();
  };
