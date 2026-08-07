/**
 * Validation rules mapping to routes.
 */
export const validateStart = (req, res, next) => {
  const { candidateId } = req.body;
  
  if (!candidateId || typeof candidateId !== 'string' || candidateId.trim() === '') {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'candidateId is required and must be a non-empty string.',
        details: { field: 'candidateId' }
      }
    });
  }
  next();
};

export const validateQuestion = (req, res, next) => {
  const { sessionId } = req.body;
  
  if (!sessionId || typeof sessionId !== 'string' || sessionId.trim() === '') {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'sessionId is required and must be a non-empty string.',
        details: { field: 'sessionId' }
      }
    });
  }
  next();
};

export const validateAnswer = (req, res, next) => {
  const { sessionId, questionId, answerText } = req.body;
  const missingFields = [];
  
  if (!sessionId || typeof sessionId !== 'string' || sessionId.trim() === '') {
    missingFields.push('sessionId');
  }
  if (!questionId || typeof questionId !== 'string' || questionId.trim() === '') {
    missingFields.push('questionId');
  }
  if (!answerText || typeof answerText !== 'string' || answerText.trim() === '') {
    missingFields.push('answerText');
  }
  
  if (missingFields.length > 0) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: `Validation failed: missing fields: ${missingFields.join(', ')}`,
        details: { missingFields }
      }
    });
  }
  next();
};
