class RecommendationService {
  /**
   * Applies the weighted competency rubric to candidate turn history and report details.
   */
  computeRecommendation(report, history = []) {
    const evaluatedTurns = (history || []).filter(h => h.answerText && h.evaluation);

    let technicalAccuracy = 60;
    let conceptCoverage = 60;
    let architectureThinking = 60;
    let problemSolving = 60;
    let communicationScore = 60;
    let tradeOffAnalysis = 50;
    let confidenceScore = 60;

    if (evaluatedTurns.length > 0) {
      let sumAccuracy = 0;
      let sumCoverage = 0;
      let sumArch = 0;
      let sumProblem = 0;
      let sumComm = 0;
      let sumTradeOff = 0;
      let sumConf = 0;

      evaluatedTurns.forEach(turn => {
        const evalData = turn.evaluation;
        
        // 1. Technical Accuracy
        const acc = evalData.correctness === 'correct' ? 100 : evalData.correctness === 'partially_correct' ? 60 : 20;
        sumAccuracy += acc;

        // 2. Concept Coverage
        const extCount = evalData.extractedConcepts?.length || 0;
        const misCount = evalData.missingConcepts?.length || 0;
        const cov = (extCount + misCount) > 0 ? (extCount / (extCount + misCount)) * 100 : 60;
        sumCoverage += cov;

        // 3. Architecture Thinking
        const depth = evalData.communicationMetrics?.reasoningDepth || 'medium';
        const arch = depth === 'high' ? 100 : depth === 'medium' ? 70 : 30;
        sumArch += arch;

        // 4. Problem Solving (Acc + Arch average)
        sumProblem += (acc + arch) / 2;

        // 5. Communication
        const comm = evalData.communicationQuality === 'strong' ? 100 : evalData.communicationQuality === 'moderate' ? 70 : 30;
        sumComm += comm;

        // 6. Trade-off Analysis
        const trade = evalData.communicationMetrics?.tradeOffAwareness === true ? 100 : 40;
        sumTradeOff += trade;

        // 7. Confidence
        const conf = (evalData.confidenceScore !== undefined ? evalData.confidenceScore : 0.5) * 100;
        sumConf += conf;
      });

      technicalAccuracy = sumAccuracy / evaluatedTurns.length;
      conceptCoverage = sumCoverage / evaluatedTurns.length;
      architectureThinking = sumArch / evaluatedTurns.length;
      problemSolving = sumProblem / evaluatedTurns.length;
      communicationScore = sumComm / evaluatedTurns.length;
      tradeOffAnalysis = sumTradeOff / evaluatedTurns.length;
      confidenceScore = sumConf / evaluatedTurns.length;
    }

    // ==== NEW: incorporate competencyMastery map if present ====
    // The session currentState.competencyMastery is expected to be passed via the report object.
    // It maps competency names to numeric mastery levels (0-100).
    // We compute an average mastery score and blend it into the overall competency score.
    let masteryScore = 0;
    if (report && report.competencyMastery && typeof report.competencyMastery.get === 'function') {
      const values = Array.from(report.competencyMastery.values());
      if (values.length > 0) {
        masteryScore = values.reduce((a, b) => a + b, 0) / values.length;
      }
    }

    // Blend the static evaluation score (computed above) with masteryScore.
    // Weight: 70% evaluation, 30% mastery.
    const evaluationScore = (
      (technicalAccuracy * 0.30) +
      (conceptCoverage * 0.20) +
      (architectureThinking * 0.15) +
      (problemSolving * 0.15) +
      (communicationScore * 0.10) +
      (tradeOffAnalysis * 0.05) +
      (confidenceScore * 0.05)
    );
    const overallCompetencyScore = Math.round(evaluationScore * 0.7 + masteryScore * 0.3);

    // Configurable Classification Thresholds (same as before)
    let label = 'borderline';
    if (overallCompetencyScore >= 90) { label = 'strong_hire'; }
    else if (overallCompetencyScore >= 80) { label = 'hire'; }
    else if (overallCompetencyScore >= 70) { label = 'hire_with_mentoring'; }
    else if (overallCompetencyScore >= 60) { label = 'borderline'; } else { label = 'no_hire'; }

    // Dynamic supporting evidence from strengths/improvements arrays
    const supportingStrengths = report.technicalStrengths && report.technicalStrengths.length > 0
      ? report.technicalStrengths.slice(0, 2)
      : ["General engineering competency"];

    const supportingGaps = report.needsImprovement && report.needsImprovement.length > 0
      ? report.needsImprovement.slice(0, 2)
      : ["Target skill reinforcement recommended"];

    return {
      label,
      overallCompetencyScore,
      supportingStrengths,
      supportingGaps
    };
  }
}

export const recommendationService = new RecommendationService();
