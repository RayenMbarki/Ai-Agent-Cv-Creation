import React, { useState, useRef } from "react";

export default function VoiceCVCreator({ onVoiceDataExtracted }) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [transcribedText, setTranscribedText] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentSection, setCurrentSection] = useState("general");
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const sections = [
    { id: "general", title: "🧑 General Info", prompt: "Tell me about yourself, your name and contact info" },
    { id: "experience", title: "💼 Experience", prompt: "Describe your work experience and jobs" },
    { id: "skills", title: "⚡ Skills", prompt: "List your technical skills and tools" },
    { id: "education", title: "🎓 Education", prompt: "Tell me about your educational background" },
    { id: "languages", title: "🌍 Languages", prompt: "What languages do you speak?" }
  ];

  const startRecording = async () => {
    try {
      console.log("🎤 Starting recording...");
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      
      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        setAudioBlob(audioBlob);
        stream.getTracks().forEach(track => track.stop());
        console.log("🛑 Recording stopped, blob size:", audioBlob.size);
      };
      
      mediaRecorderRef.current.start();
      setIsRecording(true);
      console.log("✅ Recording started successfully");
      
    } catch (error) {
      console.error('❌ Error accessing microphone:', error);
      alert('Could not access microphone. Please allow microphone access.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const processAudio = async () => {
    if (!audioBlob) {
      alert('No audio recorded!');
      return;
    }

    setIsProcessing(true);
    console.log("🔄 Processing audio... Blob size:", audioBlob.size);
    
    try {
      // Step 1: Transcribe audio
      console.log("📝 Step 1: Transcribing audio...");
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.wav');
      formData.append('section', currentSection);

      console.log("🌐 Sending request to transcription endpoint...");
      const transcribeResponse = await fetch('http://localhost:5000/transcribe-audio', {
        method: 'POST',
        body: formData
      });

      console.log("📡 Transcription response status:", transcribeResponse.status);
      
      if (!transcribeResponse.ok) {
        throw new Error(`HTTP error! status: ${transcribeResponse.status}`);
      }

      const transcribeResult = await transcribeResponse.json();
      console.log("📝 Transcription result:", transcribeResult);

      // FIXED: Check the transcription method
      const isRealTranscription = transcribeResult.method === 'real_transcription';
      const isEnhancedMock = transcribeResult.method === 'enhanced_mock_data';

      if (isRealTranscription) {
        console.log("🎉 Real transcription successful!");
        alert('🎉 Real voice transcription successful!');
      } else if (isEnhancedMock) {
        console.log("⚡ Using enhanced mock data");
        alert('⚡ Using enhanced mock data - this will still create a good CV!');
      } else {
        console.log("⚠️ Using basic mock data");
        alert('⚠️ Using basic mock data');
      }

      if (!transcribeResult.transcription) {
        throw new Error('No transcription text received');
      }

      const transcription = transcribeResult.transcription;
      setTranscribedText(transcription);
      
      // Step 2: Extract CV data
      console.log("🔄 Step 2: Extracting CV data...");
      const extractResponse = await fetch('http://localhost:5000/extract-cv-from-voice', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          transcription: transcription,
          section: currentSection,
          userInfo: {
            username: JSON.parse(localStorage.getItem("currentUser") || "{}").username || "",
            email: JSON.parse(localStorage.getItem("currentUser") || "{}").email || ""
          }
        })
      });

      console.log("📡 CV extraction response status:", extractResponse.status);

      if (!extractResponse.ok) {
        throw new Error(`HTTP error! status: ${extractResponse.status}`);
      }

      const extractResult = await extractResponse.json();
      console.log("✅ Extraction result:", extractResult);

      // FIXED: Check if the response has the expected structure
      if (!extractResult || typeof extractResult !== 'object') {
        throw new Error('Invalid response format from extraction service');
      }

      if (!extractResult.success && !extractResult.data) {
        throw new Error(extractResult.error || 'CV extraction failed - no success field or data');
      }

      // Use the data (works even if success field is missing)
      const extractedData = extractResult.data;
      if (!extractedData) {
        throw new Error('No CV data received');
      }

      console.log("🎉 CV extraction successful! Calling parent callback...");
      onVoiceDataExtracted(extractedData);
      alert('✅ CV data extracted successfully from voice!');

    } catch (error) {
      console.error('❌ Processing error:', error);
      console.error('❌ Error details:', {
        message: error.message,
        name: error.name,
        stack: error.stack
      });
      alert(`❌ Error: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const getCurrentSection = () => {
    return sections.find(s => s.id === currentSection) || sections[0];
  };

  return (
    <div className="voice-cv-creator">
      <div className="voice-header">
        <h3>🎤 Voice CV Creator</h3>
        <p>Record yourself talking about your CV and let AI extract the information!</p>
      </div>

      {/* Section Selection */}
      <div className="section-selection">
        <h4>Choose what to record:</h4>
        <div className="section-buttons">
          {sections.map(section => (
            <button
              key={section.id}
              className={`section-btn ${currentSection === section.id ? 'active' : ''}`}
              onClick={() => setCurrentSection(section.id)}
              disabled={isRecording || isProcessing}
            >
              {section.title}
            </button>
          ))}
        </div>
      </div>

      {/* Current Section Info */}
      <div className="current-section">
        <h4>{getCurrentSection().title}</h4>
        <p className="section-prompt">💡 {getCurrentSection().prompt}</p>
      </div>

      {/* Recording Controls */}
      <div className="recording-controls">
        {!isRecording ? (
          <button 
            className="record-btn start" 
            onClick={startRecording}
            disabled={isProcessing}
          >
            🎤 Start Recording
          </button>
        ) : (
          <div className="recording-status">
            <div className="recording-indicator">🔴 Recording in progress...</div>
            <button 
              className="record-btn stop" 
              onClick={stopRecording}
            >
              ⏹️ Stop Recording
            </button>
          </div>
        )}

        {audioBlob && !isRecording && (
          <div className="audio-ready">
            <div className="audio-info">✅ Audio recorded successfully!</div>
            <button 
              className="process-btn" 
              onClick={processAudio}
              disabled={isProcessing}
            >
              {isProcessing ? '🔄 Processing...' : '✨ Transcribe & Extract CV'}
            </button>
          </div>
        )}
      </div>

      {/* Transcription Display */}
      {transcribedText && (
        <div className="transcription-result">
          <h4>📝 What we heard:</h4>
          <div className="transcription-text">
            {transcribedText}
          </div>
        </div>
      )}

      {/* Debug Info */}
      <div className="debug-info">
        <h4>🔧 Debug Info:</h4>
        <ul>
          <li>Recording: {isRecording ? '🔴 Yes' : '⚪ No'}</li>
          <li>Audio Ready: {audioBlob ? '✅ Yes' : '⚪ No'}</li>
          <li>Processing: {isProcessing ? '🔄 Yes' : '⚪ No'}</li>
          <li>Current Section: {currentSection}</li>
          <li>Server: http://localhost:5000</li>
        </ul>
      </div>

      {/* Instructions */}
      <div className="instructions">
        <h4>💡 How to use:</h4>
        <ol>
          <li>Select a section to record</li>
          <li>Click "Start Recording" and allow microphone access</li>
          <li>Speak clearly about the selected topic</li>
          <li>Click "Stop Recording" when done</li>
          <li>Click "Transcribe & Extract CV" to process</li>
        </ol>
      </div>
    </div>
  );
}