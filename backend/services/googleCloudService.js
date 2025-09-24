const { SpeechClient } = require("@google-cloud/speech");
const { Translate } = require("@google-cloud/translate").v2;
const { TextToSpeechClient } = require("@google-cloud/text-to-speech");

const speechClient = new SpeechClient();
const translateClient = new Translate();
const ttsClient = new TextToSpeechClient();

/**
 * Creates and returns a new Google Cloud Speech-to-Text stream.
 * @param {object} config - The configuration for the speech stream.
 * @param {function} onDataCallback - The callback function to execute on receiving data.
 * @returns {object} The speech recognition stream.
 */
function createSpeechStream(config, onDataCallback) {
  const request = {
    config: {
      encoding: "WEBM_OPUS",
      sampleRateHertz: 48000,
      languageCode: config.sourceLang,
      alternativeLanguageCodes: [
        "en-US",
        "es-ES",
        "fr-FR",
        "de-DE",
        "tr-TR",
        "ja-JP",
      ],
      enableAutomaticPunctuation: true,
    },
    interimResults: true,
  };

  return speechClient
    .streamingRecognize(request)
    .on("error", console.error)
    .on("data", onDataCallback);
}

/**
 * Translates text and synthesizes it into speech.
 * @param {string} text - The text to translate.
 * @param {string} targetLang - The target language for translation and speech.
 * @returns {object} An object containing the translated text and audio content.
 */
async function translateAndSynthesize(text, targetLang) {
  if (!text || !targetLang) {
    throw new Error("Text and target language must be provided.");
  }

  try {
    // 1. Translation
    console.log(`Translating "${text}" to ${targetLang}`);
    let [translations] = await translateClient.translate(text, targetLang);
    const translatedText = Array.isArray(translations)
      ? translations[0]
      : translations;
    console.log(`Translated text: "${translatedText}"`);

    // 2. Text-to-Speech (TTS)
    const ttsRequest = {
      input: { text: translatedText },
      voice: { languageCode: targetLang, ssmlGender: "NEUTRAL" },
      audioConfig: { audioEncoding: "MP3" },
    };
    console.log(`Synthesizing speech for "${translatedText}"`);
    const [response] = await ttsClient.synthesizeSpeech(ttsRequest);

    return {
      translatedText: translatedText,
      audioContent: response.audioContent,
    };
  } catch (error) {
    console.error("Error in Google Cloud Service:", error);
    throw error;
  }
}

module.exports = {
  createSpeechStream,
  translateAndSynthesize,
};
