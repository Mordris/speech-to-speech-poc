const sessionManager = require("./services/sessionManager");
const googleCloudService = require("./services/googleCloudService");

function initializeSocket(io) {
  io.on("connection", (socket) => {
    console.log("A user connected with socket ID:", socket.id);
    sessionManager.createSession(socket.id);

    socket.on("start_stream", (config) => {
      handleStartStream(socket, config);
    });

    socket.on("audio_stream", (audioChunk) => {
      handleAudioStream(socket.id, audioChunk);
    });

    socket.on("stop_stream", () => {
      handleStopStream(socket);
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
      handleStopStream(socket); // Treat disconnect as a stop
      sessionManager.deleteSession(socket.id);
    });
  });
}

function handleStartStream(socket, config) {
  console.log(`Starting stream for ${socket.id}`);
  sessionManager.updateSession(socket.id, { config });

  const speechStream = googleCloudService.createSpeechStream(config, (data) => {
    const transcript = data.results[0]?.alternatives[0]?.transcript || "";
    sessionManager.updateSession(socket.id, { lastTranscript: transcript });
    socket.emit("transcript_data", transcript);

    if (data.results[0] && data.results[0].is_final) {
      console.log(
        `>>> Finalized segment (pause detected) for ${socket.id}: "${transcript}"`
      );
      processTranslation(socket, transcript);
    }
  });

  speechStream.on("end", () => {
    console.log(`Google stream ended for ${socket.id}`);
    socket.emit("stream_ended");
    sessionManager.updateSession(socket.id, { stream: null });
  });

  sessionManager.updateSession(socket.id, { stream: speechStream });
}

function handleAudioStream(socketId, audioChunk) {
  const session = sessionManager.getSession(socketId);
  if (session && session.stream) {
    session.stream.write(audioChunk);
  }
}

function handleStopStream(socket) {
  const session = sessionManager.getSession(socket.id);
  if (!session) return;

  if (session.stream) {
    // If user clicks stop, process the last known transcript
    if (session.lastTranscript) {
      console.log(
        `>>> Finalizing segment (user clicked stop) for ${socket.id}: "${session.lastTranscript}"`
      );
      processTranslation(socket, session.lastTranscript);
    }
    session.stream.end();
  }
}

async function processTranslation(socket, text) {
  const session = sessionManager.getSession(socket.id);
  if (!session || !session.config) return;

  try {
    const result = await googleCloudService.translateAndSynthesize(
      text,
      session.config.targetLang
    );
    socket.emit("translation_data", result.translatedText);
    socket.emit("audio_playback", result.audioContent);
  } catch (error) {
    console.error(`Failed to process translation for ${socket.id}`, error);
  }
}

module.exports = { initializeSocket };
