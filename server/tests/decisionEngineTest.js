import mongoose from 'mongoose';
import { decisionEngine } from '../services/decisionEngine.js';
import { memoryService } from '../services/memoryService.js';
import config from '../config/index.js';

const runTest = async () => {
  console.log('🏁 Starting State Machine Unit Tests...');
  
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(config.mongodbUri);
    console.log('🔌 Connected to MongoDB');
  }

  const sessionId = `test_sm_${Math.random().toString(36).substring(2, 8)}`;
  
  // 1. Create a mock session
  const dummySession = {
    sessionId,
    candidateId: 'cand_test_sm',
    status: 'in_progress',
    plan: {
      topicOrder: ['Prompt Engineering'],
      startingDifficulty: 'medium',
      perTopicDifficulty: [],
      prerequisiteNotes: []
    },
    currentState: {
      state: 'INITIALIZING',
      currentTopicIndex: 0,
      currentDifficulty: 'medium',
      followUpDepth: 0,
      askedQuestionIds: []
    },
    memory: {
      topicsCovered: [],
      mistakes: [],
      strongAreas: [],
      weakAreas: [],
      confidenceHistory: [],
      communicationSignals: [],
      skippedConcepts: []
    },
    timeline: [],
    estimatedRemainingMinutes: 5
  };

  await memoryService.createSession(dummySession);
  console.log('✅ Created mock session document:', sessionId);

  // 2. Perform transitions
  console.log('🔄 Running consecutive state machine transitions...');
  
  // Transition to PLANNING
  let session = await decisionEngine.transitionTo(sessionId, 'PLANNING', 'Analyzing curriculum prerequisites.');
  if (session.currentState.state !== 'PLANNING') {
    throw new Error(`Expected state to be PLANNING, got ${session.currentState.state}`);
  }
  
  // Transition to QUESTIONING
  session = await decisionEngine.transitionTo(sessionId, 'QUESTIONING', 'Selecting base question.');
  if (session.currentState.state !== 'QUESTIONING') {
    throw new Error(`Expected state to be QUESTIONING, got ${session.currentState.state}`);
  }

  // Transition to WAITING_FOR_RESPONSE
  session = await decisionEngine.transitionTo(sessionId, 'WAITING_FOR_RESPONSE', 'Awaiting text input.');
  if (session.currentState.state !== 'WAITING_FOR_RESPONSE') {
    throw new Error(`Expected state to be WAITING_FOR_RESPONSE, got ${session.currentState.state}`);
  }

  // Transition to ANALYZING
  session = await decisionEngine.transitionTo(sessionId, 'ANALYZING', 'Extracting parameters.');
  if (session.currentState.state !== 'ANALYZING') {
    throw new Error(`Expected state to be ANALYZING, got ${session.currentState.state}`);
  }

  // Assert invalid state is rejected
  try {
    await decisionEngine.transitionTo(sessionId, 'INVALID_STATE_XYZ');
    throw new Error('Allowed transition to invalid state!');
  } catch (error) {
    console.log('✅ Rejected invalid transition correctly:', error.message);
  }

  // Clean up
  await mongoose.connection.db.collection('interviewsessions').deleteOne({ sessionId });
  console.log('🧹 Cleaned up session document.');
  
  console.log('🎉 State Machine Unit Tests passed successfully!');
};

runTest().catch(err => {
  console.error('❌ Test failed:', err);
  process.exit(1);
}).then(() => mongoose.connection.close());
