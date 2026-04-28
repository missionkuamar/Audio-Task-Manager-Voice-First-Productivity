import React, { useState } from 'react';

const themes = [
  { id: 'vinyl-record', name: 'Vinyl Record', icon: 'fa-record-vinyl' },
  { id: 'sound-studio', name: 'Sound Studio', icon: 'fa-sliders-h' },
  { id: 'nightclub', name: 'Nightclub', icon: 'fa-music' },
  { id: 'radio-classic', name: 'Radio Classic', icon: 'fa-broadcast-tower' },
  { id: 'nature-sounds', name: 'Nature Sounds', icon: 'fa-leaf' },
  { id: 'sci-fi-console', name: 'Sci-Fi Console', icon: 'fa-microchip' },
  { id: '8bit-game', name: '8-bit Game', icon: 'fa-gamepad' },
  { id: 'minimal-audio', name: 'Minimal Audio', icon: 'fa-waveform' },
  { id: 'water-ripple', name: 'Water Ripple', icon: 'fa-water' },
  { id: 'fire-visualizer', name: 'Fire Visualizer', icon: 'fa-fire' },
];

const ThemeSelector = ({ currentTheme, onThemeChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  const currentThemeData = themes.find(t => t.id === currentTheme);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="px-4 py-2 bg-white/10 backdrop-blur rounded-lg hover:bg-white/20 transition-all flex items-center gap-2"
      >
        <i className={`fas ${currentThemeData?.icon || 'fa-palette'}`}></i>
        <span className="hidden sm:inline">Theme</span>
        <i className="fas fa-chevron-down text-xs"></i>
      </button>
      
      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)}
          ></div>
          <div className="absolute right-0 mt-2 w-56 bg-black/90 backdrop-blur-lg rounded-lg shadow-xl z-50 max-h-96 overflow-y-auto border border-white/10">
            <div className="p-2">
              {themes.map(theme => (
                <button
                  key={theme.id}
                  onClick={() => {
                    onThemeChange(theme.id);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg hover:bg-white/10 transition-all flex items-center gap-3 text-sm ${
                    currentTheme === theme.id ? 'bg-white/20 ring-1 ring-white/30' : ''
                  }`}
                >
                  <i className={`fas ${theme.icon} w-5`}></i>
                  <span className="flex-1">{theme.name}</span>
                  {currentTheme === theme.id && (
                    <i className="fas fa-check text-xs text-green-400"></i>
                  )}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ThemeSelector;