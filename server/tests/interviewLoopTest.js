import config from '../config/index.js';

const baseUrl = `http://localhost:${config.port}/api`;

const runIntegrationTest = async () => {
  console.log('🏁 Starting End-to-End Interview Loop Integration Test...');

  // 1. Fetch Candidates list
  console.log('\nStep 1: Listing candidates...');
  const candRes = await fetch(`${baseUrl}/candidates`);
  const candData = await candRes.json();
  if (!candData.success) throw new Error('Failed to list candidates');
  
  const testCandidate = candData.data.find(c => c.candidateId === 'cand_john_smith') || candData.data[0];
  console.log(`Using Candidate: ${testCandidate.name} (${testCandidate.candidateId})`);

  // 2. Start Interview Session
  console.log('\nStep 2: Starting interview session...');
  const startRes = await fetch(`${baseUrl}/interview/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ candidateId: testCandidate.candidateId })
  });
  const startData = await startRes.json();
  if (!startData.success) {
    console.error('Start failed:', startData);
    throw new Error('Start failed');
  }

  const { sessionId, plan } = startData.data;
  console.log(`✅ Session created successfully! sessionId: ${sessionId}`);
  console.log(`Plan topics: ${plan.topicOrder.join(' -> ')}`);
  console.log(`Starting Difficulty: ${plan.startingDifficulty}`);
  console.log(`Prerequisite Notes:`, plan.prerequisiteNotes);

  const authHeader = `Bearer ${testCandidate.candidateId}`;
  let currentQuestion = null;
  let done = false;
  let cycle = 1;

  // 3. Loop through Q&A cycle
  while (!done && cycle < 25) {
    console.log(`\n--- Q&A Turn #${cycle} ---`);

    // Fetch the question
    console.log('Fetching active question...');
    const qRes = await fetch(`${baseUrl}/interview/question`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authHeader
      },
      body: JSON.stringify({ sessionId })
    });
    const qData = await qRes.json();
    if (!qData.success) {
      console.error('Fetch question failed:', qData);
      throw new Error('Fetch question failed');
    }

    if (qData.data.type === 'complete') {
      console.log('🏁 Interview engine returned COMPLETE.');
      done = true;
      break;
    }

    currentQuestion = qData.data;
    console.log(`[Question ID: ${currentQuestion.questionId}] [Topic: ${currentQuestion.topic}] [Difficulty: ${currentQuestion.difficulty}]`);
    console.log(`Question: "${currentQuestion.questionText}"`);
    console.log(`Is Follow-up: ${currentQuestion.isFollowUp}`);

    // Formulate a mock answer
    let mockAnswer = `This is a standard answer regarding ${currentQuestion.topic} discussing general architectures and trade-offs.`;
    
    // Customize answer for specific topics to look realistic
    if (currentQuestion.topic === 'Embeddings & Similarity') {
      mockAnswer = 'Cosine similarity measures the angle between two dense vectors, ignoring magnitude. L2 distance measures absolute distance. Embeddings map semantic text to high-dimensional continuous vectors.';
    } else if (currentQuestion.topic === 'Vector Databases') {
      mockAnswer = 'ANN search stands for Approximate Nearest Neighbors. HNSW is a hierarchical graph approach that traverses layers to locate nearest nodes quickly, which is much faster than O(N) linear exact search.';
    } else if (currentQuestion.topic === 'Prompt Engineering') {
      mockAnswer = 'Few-shot prompting provides input-output examples to guide the LLM. Chain of Thought forces the model to explain its reasoning step by step before outputting the final answer.';
    }

    console.log(`Answering: "${mockAnswer}"`);

    // Submit the answer
    const ansRes = await fetch(`${baseUrl}/interview/answer`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authHeader
      },
      body: JSON.stringify({
        sessionId,
        questionId: currentQuestion.questionId,
        answerText: mockAnswer
      })
    });
    const ansData = await ansRes.json();
    if (!ansData.success) {
      console.error('Answer submission failed:', ansData);
      throw new Error('Answer submission failed');
    }

    const { evaluation, next, liveMetrics } = ansData.data;
    console.log(`\nEvaluation correctness: ${evaluation.correctness}`);
    console.log(`Communication Quality: ${evaluation.communicationQuality}`);
    console.log(`Difficulty adjusted signal: ${evaluation.difficultySignal}`);
    console.log(`Missing Concepts:`, evaluation.missingConcepts);
    console.log(`Reasoning: "${evaluation.reasoning}"`);
    console.log(`Metrics -> Coverage: ${liveMetrics.coveragePercent}%, Avg Confidence: ${liveMetrics.averageConfidence}, Est Remaining: ${liveMetrics.estimatedRemainingMinutes}m`);

    if (next.type === 'complete') {
      console.log('🏁 Interview cycle complete.');
      done = true;
    } else {
      console.log(`Next Action Type: ${next.type}`);
    }

    cycle++;
  }

  // 4. Retrieve Final Report
  console.log('\nStep 4: Fetching final recruiter report...');
  const rRes = await fetch(`${baseUrl}/interview/report/${sessionId}`, {
    method: 'GET',
    headers: {
      'Authorization': authHeader
    }
  });
  const rData = await rRes.json();
  if (!rData.success) {
    console.error('Report fetching failed:', rData);
    throw new Error('Report fetching failed');
  }

  const report = rData.data;
  console.log('\n=============================================================');
  console.log('📋 FINAL RECRUITER REPORT');
  console.log('=============================================================');
  console.log(`Session ID: ${report.sessionId}`);
  console.log(`Recommendation: ${report.recommendation.label.toUpperCase()}`);
  console.log(`Supporting Strengths:`, report.recommendation.supportingStrengths);
  console.log(`Supporting Gaps:`, report.recommendation.supportingGaps);
  console.log('\nTechnical Strengths:', report.technicalStrengths);
  console.log('Needs Improvement:', report.needsImprovement);
  console.log(`Communication Quality: ${report.communication}`);
  console.log(`System Design Rating: ${report.systemDesign}`);
  console.log(`\nNarrative Summary:\n"${report.narrativeSummary}"`);
  console.log('\nRadar Chart Data:', report.skillRadar);
  console.log('=============================================================');
  console.log('🎉 Integration test completed successfully!');
};

runIntegrationTest().catch(err => {
  console.error('❌ Integration test failed:', err);
  process.exit(1);
});
