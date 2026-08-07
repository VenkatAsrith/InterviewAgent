/**
 * Mock authentication middleware.
 * Expects an Authorization header in the format: Bearer <candidateId>
 */
export const mockAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHENTICATED',
        message: 'Authentication token is missing or invalid. Use Bearer <candidateId>.'
      }
    });
  }

  const candidateId = authHeader.split(' ')[1];

  if (!candidateId) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHENTICATED',
        message: 'Invalid candidate identifier in Authorization header.'
      }
    });
  }

  // Attach candidate identity to request
  req.candidateId = candidateId;
  next();
};
