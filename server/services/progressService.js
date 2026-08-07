class ProgressService {
  /**
   * Derives live progress metrics from the session state.
   */
  calculateMetrics(session) {
    const totalTopics = session.plan?.topicOrder?.length || 0;
    const currentTopicIndex = session.currentState?.currentTopicIndex || 0;
    
    // 1. Coverage percentage
    const coveragePercent = totalTopics > 0 
      ? Math.round((currentTopicIndex / totalTopics) * 100) 
      : 0;

    // 2. Average confidence
    const confidenceHistory = session.memory?.confidenceHistory || [];
    const averageConfidence = confidenceHistory.length > 0
      ? parseFloat((confidenceHistory.reduce((sum, val) => sum + val, 0) / confidenceHistory.length).toFixed(2))
      : 0;

    // 3. Topics covered
    const topicsCovered = session.memory?.topicsCovered?.length || 0;

    // 4. Estimated remaining minutes
    // Assume average of 3 minutes per remaining topic
    const remainingTopicsCount = Math.max(0, totalTopics - currentTopicIndex);
    const estimatedRemainingMinutes = remainingTopicsCount * 3;

    return {
      coveragePercent,
      averageConfidence,
      topicsCovered,
      estimatedRemainingMinutes
    };
  }
}

export const progressService = new ProgressService();
