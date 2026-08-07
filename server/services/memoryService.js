import InterviewSession from '../models/interviewSession.js';
import InterviewHistory from '../models/interviewHistory.js';

class MemoryService {
  /**
   * Retrieves a live interview session by ID.
   */
  async getSession(sessionId) {
    return await InterviewSession.findOne({ sessionId });
  }

  /**
   * Creates and persists a new interview session.
   */
  async createSession(sessionData) {
    const session = new InterviewSession(sessionData);
    return await session.save();
  }

  /**
   * Updates an existing interview session.
   */
  async updateSession(sessionId, updateData) {
    return await InterviewSession.findOneAndUpdate(
      { sessionId },
      { $set: updateData },
      { new: true }
    );
  }

  /**
   * Appends an event to the session timeline.
   */
  async appendTimelineEvent(sessionId, eventType, summary) {
    return await InterviewSession.findOneAndUpdate(
      { sessionId },
      { 
        $push: { 
          timeline: { 
            timestamp: new Date(), 
            eventType, 
            summary 
          } 
        } 
      },
      { new: true }
    );
  }

  /**
   * Saves an append-only Q&A turn history item.
   */
  async addTurnToHistory(turnData) {
    const historyItem = new InterviewHistory(turnData);
    return await historyItem.save();
  }

  /**
   * Retrieves the full turn history for a session, ordered by turnIndex.
   */
  async getHistory(sessionId) {
    return await InterviewHistory.find({ sessionId }).sort({ turnIndex: 1 });
  }

  /**
   * Gets the total number of turns recorded for a session.
   */
  async getTurnCount(sessionId) {
    return await InterviewHistory.countDocuments({ sessionId });
  }
}

export const memoryService = new MemoryService();
