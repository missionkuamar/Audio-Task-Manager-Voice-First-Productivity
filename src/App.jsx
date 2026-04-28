import React, { useState, useEffect, useCallback } from 'react';
import VoiceInput from './components/VoiceInput';
import SoundWave from './components/SoundWave';
import TaskList from './components/TaskList';
import ClapDetector from './components/ClapDetector';
import ThemeSelector from './components/ThemeSelector';

const App = () => {
  const [tasks, setTasks] = useState([]);
  const [theme, setTheme] = useState('sound-studio');
  const [ambientNoise, setAmbientNoise] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [voiceLog, setVoiceLog] = useState([]);

  // Load tasks from localStorage
  useEffect(() => {
    const savedTasks = localStorage.getItem('audioTasks');
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    }
  }, []);

  // Save tasks to localStorage
  useEffect(() => {
    localStorage.setItem('audioTasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = useCallback((description) => {
    if (!description.trim()) return;
    
    const newTask = {
      id: Date.now(),
      text: description,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    
    setTasks(prev => [newTask, ...prev]);
    addVoiceLog(`Added: "${description}"`);
    
    // Speak confirmation
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(`Task added: ${description}`);
      utterance.rate = 0.9;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }
  }, []);

  const completeCurrentTask = useCallback(() => {
    const pendingTask = tasks.find(task => !task.completed);
    if (pendingTask) {
      setTasks(prev => prev.map(task => 
        task.id === pendingTask.id 
          ? { ...task, completed: true, completedAt: new Date().toISOString() }
          : task
      ));
      addVoiceLog(`Completed: "${pendingTask.text}" ✓`);
      
      // Play completion sound effect (simple beep using Web Audio)
      playBeep();
      
      // Speak completion
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(`Task completed! ${pendingTask.text}`);
        utterance.rate = 0.9;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
      }
    }
  }, [tasks]);

  const playBeep = () => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 880;
      gainNode.gain.value = 0.3;
      
      oscillator.start();
      gainNode.gain.exponentialRampToValueAtTime(0.00001, audioContext.currentTime + 0.3);
      oscillator.stop(audioContext.currentTime + 0.3);
      
      audioContext.resume();
    } catch(e) {
      console.log('Audio context error:', e);
    }
  };

  const readTasksAloud = useCallback(() => {
    const pendingTasks = tasks.filter(t => !t.completed);
    const completedTasks = tasks.filter(t => t.completed);
    
    if (pendingTasks.length === 0 && completedTasks.length === 0) {
      const utterance = new SpeechSynthesisUtterance("No tasks in your list. Say 'add task' followed by your task.");
      window.speechSynthesis.speak(utterance);
      return;
    }
    
    let message = `You have ${pendingTasks.length} pending tasks. `;
    if (pendingTasks.length > 0) {
      message += `Pending tasks: ${pendingTasks.map(t => t.text).join(', ')}. `;
    }
    if (completedTasks.length > 0) {
      message += `Completed: ${completedTasks.length} tasks.`;
    }
    
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.rate = 0.85;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    
    addVoiceLog(`Read aloud: ${message.substring(0, 100)}...`);
  }, [tasks]);

  const addVoiceLog = (message) => {
    setVoiceLog(prev => [{
      id: Date.now(),
      message,
      timestamp: new Date().toLocaleTimeString(),
    }, ...prev].slice(0, 20));
  };

  const deleteTask = useCallback((id) => {
    const taskToDelete = tasks.find(t => t.id === id);
    setTasks(prev => prev.filter(task => task.id !== id));
    if (taskToDelete) {
      addVoiceLog(`Deleted: "${taskToDelete.text}"`);
    }
  }, [tasks]);

  const toggleTask = useCallback((id) => {
    setTasks(prev => prev.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
    const task = tasks.find(t => t.id === id);
    if (task && !task.completed) {
      addVoiceLog(`Marked complete: "${task.text}"`);
    }
  }, [tasks]);

  // Get wave height based on pending task count
  const pendingCount = tasks.filter(t => !t.completed).length;
  const waveIntensity = Math.min(1, pendingCount / 10);

  // Theme classes mapping
  const getThemeClasses = () => {
    const themes = {
      'vinyl-record': 'bg-gradient-to-br from-gray-900 via-black to-gray-800 text-white',
      'sound-studio': 'bg-gradient-to-br from-slate-800 via-gray-800 to-slate-900 text-gray-100',
      'nightclub': 'bg-gradient-to-br from-purple-900 via-pink-800 to-red-900 text-white',
      'radio-classic': 'bg-gradient-to-br from-amber-900 via-yellow-800 to-orange-900 text-amber-100',
      'nature-sounds': 'bg-gradient-to-br from-emerald-900 via-teal-800 to-green-900 text-emerald-100',
      'sci-fi-console': 'bg-gradient-to-br from-cyan-900 via-blue-900 to-indigo-900 text-cyan-100',
      '8bit-game': 'bg-gradient-to-br from-green-800 via-lime-700 to-emerald-800 text-green-100',
      'minimal-audio': 'bg-gradient-to-br from-stone-800 via-neutral-800 to-zinc-900 text-stone-200',
      'water-ripple': 'bg-gradient-to-br from-blue-900 via-cyan-800 to-sky-900 text-blue-100',
      'fire-visualizer': 'bg-gradient-to-br from-orange-900 via-red-800 to-amber-900 text-orange-100',
    };
    return themes[theme] || themes['sound-studio'];
  };

  return (
    <div className={`min-h-screen transition-all duration-500 ${getThemeClasses()}`}>
      <ClapDetector onClapDetected={completeCurrentTask} addLog={addVoiceLog} />
      
      <div className="container mx-auto px-4 py-6 md:py-8 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              🎙️ Audio Task Manager
            </h1>
            <p className="text-sm opacity-80 mt-1">Voice-first productivity • Clap to complete</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={readTasksAloud}
              className="px-4 py-2 bg-white/10 backdrop-blur rounded-lg hover:bg-white/20 transition-all flex items-center gap-2"
            >
              <i className="fas fa-volume-up"></i>
              <span className="hidden sm:inline">Read Tasks</span>
            </button>
            <ThemeSelector currentTheme={theme} onThemeChange={setTheme} />
          </div>
        </div>

        {/* Responsive Grid: Mobile vertical, Tablet side-by-side, Desktop 3-col */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Left Column: Sound Wave + Mic */}
          <div className="space-y-6">
            <div className="bg-black/20 backdrop-blur-sm rounded-2xl p-6">
              <SoundWave 
                intensity={waveIntensity} 
                ambientNoise={ambientNoise}
                isListening={isListening}
                theme={theme}
                pendingCount={pendingCount}
              />
              <div className="text-center mt-4 text-sm opacity-70">
                {pendingCount} pending {pendingCount === 1 ? 'task' : 'tasks'} • Wave grows with tasks
              </div>
            </div>
            
            <VoiceInput 
              onAddTask={addTask}
              onListeningChange={setIsListening}
              addLog={addVoiceLog}
              theme={theme}
            />
            
            {/* Keyboard shortcut hint */}
            <div className="text-xs text-center opacity-60 bg-black/20 rounded-lg p-3">
              ⌨️ Keyboard: Press 'V' to listen, 'C' to complete task, 'R' to read tasks
            </div>
          </div>

          {/* Middle Column: Task List */}
          <div className="lg:col-span-1">
            <TaskList 
              tasks={tasks}
              onToggleTask={toggleTask}
              onDeleteTask={deleteTask}
              theme={theme}
            />
          </div>

          {/* Right Column: Voice Log (Desktop only) */}
          <div className="hidden lg:block bg-black/20 backdrop-blur-sm rounded-2xl p-4">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <i className="fas fa-history"></i> Voice Activity Log
            </h3>
            <div className="space-y-2 max-h-[500px] overflow-y-auto">
              {voiceLog.length === 0 ? (
                <p className="text-sm opacity-50 text-center py-8">No voice activity yet</p>
              ) : (
                voiceLog.map(log => (
                  <div key={log.id} className="text-xs p-2 bg-white/5 rounded border-l-2 border-white/30">
                    <span className="opacity-60">{log.timestamp}</span>
                    <p className="mt-1">{log.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Mobile voice log (scrollable) */}
        <div className="lg:hidden mt-6 bg-black/20 backdrop-blur-sm rounded-2xl p-4">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <i className="fas fa-history"></i> Voice Activity Log
          </h3>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {voiceLog.slice(0, 5).map(log => (
              <div key={log.id} className="text-xs p-2 bg-white/5 rounded">
                <span className="opacity-60">{log.timestamp}</span>
                <p>{log.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;