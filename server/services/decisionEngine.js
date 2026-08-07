import InterviewSession from '../models/interviewSession.js';
import { memoryService } from './memoryService.js';

class DecisionEngine {
  constructor() {
    this.validStates = [
      "INITIALIZING",
      "PLANNING",
      "QUESTIONING",
      "WAITING_FOR_RESPONSE",
      "ANALYZING",
      "EVALUATING",
      "GENERATING_FOLLOWUP",
      "UPDATING_MEMORY",
      "DECISION",
      "NEXT_TOPIC",
      "GENERATING_REPORT",
      "COMPLETED"
    ];
  }

  /**
   * Transitions session to targetState and logs detailed decision metadata in DB
   */
  async transitionTo(sessionId, targetState, summary = null) {
    if (!this.validStates.includes(targetState)) {
      throw new Error(`Invalid state transition requested: ${targetState}`);
    }

    const session = await InterviewSession.findOne({ sessionId });
    if (!session) {
      throw new Error(`Session ${sessionId} not found.`);
    }

    const previousState = session.currentState.state || "UNKNOWN";
    session.currentState.state = targetState;
    await session.save();

    console.log(`🤖 [State Machine] Session ${sessionId}: Transitioned from ${previousState} ➔ ${targetState}`);

    if (summary) {
      let eventType = 'topic_change';
      if (targetState === 'QUESTIONING' || targetState === 'WAITING_FOR_RESPONSE') eventType = 'question';
      if (targetState === 'EVALUATING' || targetState === 'UPDATING_MEMORY') eventType = 'evaluation';
      if (targetState === 'GENERATING_FOLLOWUP') eventType = 'follow_up';

      await memoryService.appendTimelineEvent(sessionId, eventType, `[State: ${targetState}] ${summary}`);
    }

    return session;
  }
}

export const decisionEngine = new DecisionEngine();
