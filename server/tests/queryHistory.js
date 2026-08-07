import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import InterviewHistory from '../models/interviewHistory.js';
import InterviewSession from '../models/interviewSession.js';

const run = async () => {
  await connectDB();
  
  // Find the latest completed or in_progress session
  const latestSession = await InterviewSession.findOne().sort({ createdAt: -1 });
  if (!latestSession) {
    console.log('No sessions found.');
    process.exit(0);
  }
  
  console.log(`Session: ${latestSession.sessionId}, status: ${latestSession.status}`);
  
  const history = await InterviewHistory.find({ sessionId: latestSession.sessionId }).sort({ turnIndex: 1 });
  console.log(`History turns found: ${history.length}`);
  
  history.forEach(t => {
    console.log(`\nTurn Index: ${t.turnIndex}`);
    console.log(`Topic: ${t.topic}`);
    console.log(`Question ID: ${t.questionId}`);
    console.log(`Question: "${t.questionText.substring(0, 50)}..."`);
    console.log(`Answer Text: "${t.answerText}"`);
    console.log(`Is Evaluated:`, !!t.evaluation);
    if (t.evaluation) {
      console.log(`Evaluation:`, t.evaluation.correctness);
    }
  });
  
  process.exit(0);
};

run().catch(console.error);
