// ─── Competency Recommendation Roadmap Resources ───────────────────────────
// Maps weak topics to curated learning resources for the upskilling roadmap.
const TOPIC_RESOURCES = {
  "Prompt Engineering":          "Study chain-of-thought prompting, few-shot patterns, and system prompt design.",
  "Embeddings & Similarity":     "Review cosine similarity, sentence-transformers, and embedding model benchmarks.",
  "Vector Databases":            "Explore FAISS, Pinecone, Weaviate — indexing strategies and ANN search.",
  "RAG Architectures":           "Practice HyperRAG, multi-step retrieval, and query rewriting techniques.",
  "LLM Fine-Tuning":             "Study LoRA, QLoRA, PEFT, and instruction-tuning datasets.",
  "Agentic Workflows":           "Build tool-calling agents with LangChain/LangGraph; study ReAct and Plan-and-Execute.",
  "Evaluation & Guardrails":     "Explore RAGAS, Giskard, and constitutional AI guardrail techniques.",
  "Model Serving & Optimization": "Learn vLLM, TGI, quantization (GPTQ/AWQ), and batching strategies."
};

class RecommendationService {
  /**
   * Applies the weighted competency rubric to candidate turn history and report details.
   * Now also produces:
   *  - competencyBreakdown: per-topic mastery scores (from session.competencyMastery or computed)
   *  - learningRoadmap: array of targeted upskilling items for weak topics
   *  - evidenceItems: specific answer/gap items that drove the score
   */
  computeRecommendation(report, history = [], competencyMastery = null) {
    const evaluatedTurns = (history || []).filter(h => h.answerText && h.evaluation);

    let technicalAccuracy = 60;
    let conceptCoverage = 60;
    let architectureThinking = 60;
    let problemSolving = 60;
    let communicationScore = 60;
    let tradeOffAnalysis = 50;
    let confidenceScore = 60;

    // ── Evidence collector for audit ────────────────────────────────────────
    const evidenceItems = [];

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

        // ── Collect evidence items ─────────────────────────────────────────
        if (evalData.correctness === 'correct' && acc === 100) {
          evidenceItems.push(`✓ Strong answer on "${turn.topic}": demonstrated ${evalData.extractedConcepts?.slice(0, 2).join(', ') || 'key concepts'}.`);
        }
        if (evalData.correctness === 'incorrect' && (evalData.missingConcepts?.length || 0) > 0) {
          evidenceItems.push(`✗ Gap on "${turn.topic}": missing ${evalData.missingConcepts.slice(0, 2).join(', ')}.`);
        }
        if (evalData.communicationQuality === 'weak') {
          evidenceItems.push(`⚠ Communication weakness on "${turn.topic}": reasoning depth "${depth}".`);
        }
      });

      technicalAccuracy    = sumAccuracy  / evaluatedTurns.length;
      conceptCoverage      = sumCoverage  / evaluatedTurns.length;
      architectureThinking = sumArch      / evaluatedTurns.length;
      problemSolving       = sumProblem   / evaluatedTurns.length;
      communicationScore   = sumComm      / evaluatedTurns.length;
      tradeOffAnalysis     = sumTradeOff  / evaluatedTurns.length;
      confidenceScore      = sumConf      / evaluatedTurns.length;
    }

    // ── Phase 3: Competency breakdown from live mastery map ─────────────────
    // competencyMastery can be a Mongoose Map or a plain object.
    let competencyBreakdown = {};
    let masteryScore = 0;

    if (competencyMastery) {
      const entries = typeof competencyMastery.entries === 'function'
        ? Array.from(competencyMastery.entries())   // Mongoose Map
        : Object.entries(competencyMastery);         // plain object (from toObject())

      if (entries.length > 0) {
        let masterySum = 0;
        entries.forEach(([topic, level]) => {
          competencyBreakdown[topic] = Math.round(Number(level));
          masterySum += Number(level);
        });
        masteryScore = masterySum / entries.length;
      }
    } else if (report?.competencyMastery) {
      // Fallback: mastery passed inside report object (legacy path)
      const src = report.competencyMastery;
      const entries = typeof src.entries === 'function'
        ? Array.from(src.entries())
        : Object.entries(src);
      if (entries.length > 0) {
        let masterySum = 0;
        entries.forEach(([topic, level]) => {
          competencyBreakdown[topic] = Math.round(Number(level));
          masterySum += Number(level);
        });
        masteryScore = masterySum / entries.length;
      }
    }

    // Blend the static evaluation score (computed above) with masteryScore.
    // Weight: 70% evaluation, 30% mastery.
    const evaluationScore = (
      (technicalAccuracy    * 0.30) +
      (conceptCoverage      * 0.20) +
      (architectureThinking * 0.15) +
      (problemSolving       * 0.15) +
      (communicationScore   * 0.10) +
      (tradeOffAnalysis     * 0.05) +
      (confidenceScore      * 0.05)
    );
    const overallCompetencyScore = Math.round(
      masteryScore > 0
        ? evaluationScore * 0.7 + masteryScore * 0.3
        : evaluationScore
    );

    // ── Classification thresholds ────────────────────────────────────────────
    let label = 'borderline';
    if (overallCompetencyScore >= 90)      { label = 'strong_hire'; }
    else if (overallCompetencyScore >= 80)  { label = 'hire'; }
    else if (overallCompetencyScore >= 70)  { label = 'hire_with_mentoring'; }
    else if (overallCompetencyScore >= 60)  { label = 'borderline'; }
    else                                    { label = 'no_hire'; }

    // ── Phase 3: Dynamic learning roadmap from weak mastery topics ───────────
    const dynamicRoadmap = [];
    Object.entries(competencyBreakdown).forEach(([topic, level]) => {
      if (level < 60) {
        const resource = TOPIC_RESOURCES[topic] || `Deep-dive study of ${topic} concepts recommended.`;
        dynamicRoadmap.push(`[${topic} — Score ${level}/100] ${resource}`);
      }
    });

    // Merge AI-generated roadmap from report with dynamic mastery roadmap
    const reportRoadmap = report?.learningRoadmap || [];
    const mergedRoadmap = [
      ...dynamicRoadmap,
      ...reportRoadmap.filter(item => !dynamicRoadmap.some(d => d.includes(item)))
    ].slice(0, 8); // cap at 8 items

    // ── Evidence from strengths/gaps ─────────────────────────────────────────
    const supportingStrengths = report?.technicalStrengths?.length > 0
      ? report.technicalStrengths.slice(0, 2)
      : ["General engineering competency"];

    const supportingGaps = report?.needsImprovement?.length > 0
      ? report.needsImprovement.slice(0, 2)
      : ["Target skill reinforcement recommended"];

    return {
      label,
      overallCompetencyScore,
      supportingStrengths,
      supportingGaps,
      competencyBreakdown,
      learningRoadmap: mergedRoadmap,
      evidenceItems: evidenceItems.slice(0, 6)
    };
  }
}

export const recommendationService = new RecommendationService();
