import { useState, useRef } from "react";

export default function VoiceControl({ onCommand }) {
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  const startListening = () => {
    if (!SpeechRecognition) {
      alert("Speech Recognition not supported");
      return;
    }

    // ✅ create only once
    if (!recognitionRef.current) {
      const recognition = new SpeechRecognition();

      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.lang = "en-US";

      recognition.onstart = () => setListening(true);

      recognition.onresult = (event) => {
        const transcript =
          event.results[event.resultIndex][0].transcript
            .toLowerCase()
            .trim();

        console.log("🎤:", transcript);
        onCommand(transcript);
      };

      recognition.onend = () => {
        // auto restart
        if (recognitionRef.current) {
          try {
            recognition.start();
          } catch {}
        }
      };

      recognitionRef.current = recognition;
    }

    recognitionRef.current.start();
  };

  const stopListening = () => {
    setListening(false);
    recognitionRef.current?.stop();
    recognitionRef.current = null; // ✅ reset clean
  };

  return (
    <button onClick={listening ? stopListening : startListening}>
      {listening ? "🎤 Stop" : "🎤 Voice"}
    </button>
  );
}