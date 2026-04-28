import React, { useState, useEffect, useCallback } from 'react';

const VoiceInput = ({ onAddTask, onListeningChange, addLog, theme }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [recognition, setRecognition] = useState(null);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      recognitionInstance.continuous = true;
      recognitionInstance.interimResults = true;
      recognitionInstance.lang = 'en-US';
      
      recognitionInstance.onresult = (event) => {
        let finalTranscript = '';
        let interimTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcriptPiece = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcriptPiece;
          } else {
            interimTranscript += transcriptPiece;
          }
        }
        
        const currentTranscript = finalTranscript || interimTranscript;
        setTranscript(currentTranscript);
        
        // Parse for "add task" command
        const lowerTranscript = currentTranscript.toLowerCase();
        if (lowerTranscript.includes('add task')) {
          const taskMatch = currentTranscript.match(/add task[:]?\s*(.+)/i);
          if (taskMatch && taskMatch[1]) {
            const taskText = taskMatch[1].trim();
            if (taskText) {
              onAddTask(taskText);
              setTranscript('');
              recognitionInstance.stop();
              setIsListening(false);
              onListeningChange(false);
            }
          }
        }
      };
      
      recognitionInstance.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
        onListeningChange(false);
        addLog(`Voice error: ${event.error}`);
      };
      
      recognitionInstance.onend = () => {
        setIsListening(false);
        onListeningChange(false);
      };
      
      setRecognition(recognitionInstance);
    } else {
      addLog('Speech recognition not supported in this browser');
    }
  }, [onAddTask, onListeningChange, addLog]);

  const toggleListening = useCallback(() => {
    if (!recognition) {
      alert('Speech recognition not supported. Please use Chrome, Edge, or Safari.');
      return;
    }
    
    if (isListening) {
      recognition.stop();
      setIsListening(false);
      onListeningChange(false);
      addLog('Voice input stopped');
    } else {
      setTranscript('');
      recognition.start();
      setIsListening(true);
      onListeningChange(true);
      addLog('🎤 Listening... Say "Add task" followed by your task');
    }
  }, [recognition, isListening, onListeningChange, addLog]);

  // Keyboard shortcut: V key
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.key === 'v' || e.key === 'V') {
        e.preventDefault();
        toggleListening();
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [toggleListening]);

  return (
    <div className="bg-black/20 backdrop-blur-sm rounded-2xl p-6 text-center">
      <button
        onClick={toggleListening}
        className={`relative w-32 h-32 md:w-40 md:h-40 rounded-full flex items-center justify-center transition-all ${
          isListening 
            ? 'bg-red-500 mic-button-pulse scale-110' 
            : 'bg-white/20 hover:bg-white/30'
        }`}
      >
        <i className={`fas fa-microphone text-5xl md:text-6xl ${isListening ? 'text-white' : 'text-white/80'}`}></i>
        {isListening && (
          <div className="absolute inset-0 rounded-full border-4 border-red-400 animate-ping"></div>
        )}
      </button>
      
      <div className="mt-4">
        <p className="text-sm font-medium">
          {isListening ? '🎙️ Listening...' : 'Tap mic or press V'}
        </p>
        {transcript && (
          <p className="text-xs mt-2 opacity-80 bg-white/10 p-2 rounded">
            "{transcript}"
          </p>
        )}
        <p className="text-xs opacity-60 mt-3">
          Try: <span className="font-mono bg-white/10 px-2 py-1 rounded">"Add task: Buy groceries"</span>
        </p>
      </div>
    </div>
  );
};

export default VoiceInput;