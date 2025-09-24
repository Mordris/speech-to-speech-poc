// A simple in-memory session manager for our PoC.
// In a larger application, this could be backed by a database like Redis.
class SessionManager {
  constructor() {
    this.sessions = new Map();
  }

  // Creates a new session for a client
  createSession(socketId) {
    this.sessions.set(socketId, {
      stream: null,
      config: null,
      lastTranscript: "",
    });
    console.log(`Session created for ${socketId}`);
  }

  // Retrieves a session by socket ID
  getSession(socketId) {
    return this.sessions.get(socketId);
  }

  // Updates a session's data
  updateSession(socketId, data) {
    const session = this.getSession(socketId);
    if (session) {
      Object.assign(session, data);
    }
  }

  // Deletes a session when a client disconnects
  deleteSession(socketId) {
    this.sessions.delete(socketId);
    console.log(`Session deleted for ${socketId}`);
  }
}

// Export a singleton instance so the whole app uses the same session manager
module.exports = new SessionManager();
