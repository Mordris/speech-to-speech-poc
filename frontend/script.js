const socket = io("http://localhost:3000");

const recordButton = document.getElementById("recordButton");
const transcriptDiv = document.getElementById("transcript");
const sourceLangSelect = document.getElementById("sourceLang");
const targetLangSelect = document.getElementById("targetLang");
// NEW: Get reference to the new translation element
const translationDiv = document.getElementById("translation");

let isRecording = false;
let mediaRecorder;

socket.on("connect", () => {
  console.log("Connected to server with ID:", socket.id);
});

socket.on("transcript_data", (transcript) => {
  transcriptDiv.textContent = transcript;
});

// --- NEW: Listen for translation data ---
socket.on("translation_data", (translation) => {
  translationDiv.textContent = translation;
});

// --- NEW: Listen for audio playback data ---
socket.on("audio_playback", (audioBytes) => {
  // The received data is a buffer. We create a Blob, then a URL from it.
  const blob = new Blob([audioBytes], { type: "audio/mpeg" });
  const url = window.URL.createObjectURL(blob);
  const audio = new Audio(url);
  audio.play();
  console.log("Playing received audio.");
});

socket.on("stream_ended", () => {
  console.log("Server indicated stream has ended.");
  if (isRecording) {
    stopRecording();
    alert("Recording session timed out. Please click Record to start again.");
  }
});

function stopRecording() {
  if (mediaRecorder && mediaRecorder.state === "recording") {
    mediaRecorder.stop();
  }
  recordButton.textContent = "Record";
  isRecording = false;
}

recordButton.addEventListener("click", async () => {
  if (!isRecording) {
    try {
      // Clear previous results
      transcriptDiv.textContent = "";
      translationDiv.textContent = "";

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // MODIFIED: Send both source and target languages
      const sourceLang = sourceLangSelect.value;
      const targetLang = targetLangSelect.value;
      socket.emit("start_stream", { sourceLang, targetLang });

      mediaRecorder = new MediaRecorder(stream, {
        mimeType: "audio/webm; codecs=opus",
      });

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          socket.emit("audio_stream", event.data);
        }
      };

      mediaRecorder.onstop = () => {
        console.log("MediaRecorder stopped, telling server to stop stream.");
        socket.emit("stop_stream");
      };

      mediaRecorder.start(500);
      recordButton.textContent = "Stop";
      isRecording = true;
      console.log("Recording started...");
    } catch (error) {
      console.error("Error accessing microphone:", error);
      alert("Could not access microphone.");
    }
  } else {
    stopRecording();
  }
});
