const { validationResult, param } = require('express-validator');

/**
 * Collect express-validator errors and respond with HTTP 400 if any exist.
 */
const handleValidationErrors = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const errors = result.array().map((err) => ({
    field: err.path,
    message: err.msg,
  }));

  return res.status(400).json({
    success: false,
    message: errors[0].message,
    errors,
  });
};

/**
 * Reusable route param ObjectId validator.
 */
const validateObjectId = (paramName = 'id') => [
  param(paramName).isMongoId().withMessage(`Invalid ${paramName} format`),
  handleValidationErrors,
];

/**
 * Normalize skills input from an array or comma-separated string into unique trimmed strings.
 */
const normalizeSkills = (input) => {
  if (input === undefined || input === null) return undefined;
  const rawList = Array.isArray(input) ? input : String(input).split(',');
  const cleaned = rawList
    .map((item) => String(item).trim())
    .filter(Boolean);
  return [...new Set(cleaned)];
};

module.exports = {
  handleValidationErrors,
  validateObjectId,
  normalizeSkills,
};
