import React, { useState } from 'react';

const themes = [
  { id: 'vinyl-record', name: 'Vinyl Record', icon: 'fa-record-vinyl' },
  { id: 'sound-studio', name: 'Sound Studio', icon: 'fa-sliders-h' },
  { id: 'nightclub', name: 'Nightclub', icon: 'fa-music' },
  { id: 'radio-classic', name: 'Radio Classic', icon: 'fa-broadcast-tower' },
  { id: 'nature-sounds', name: 'Nature', icon: 'fa-leaf' },
  { id: 'sci-fi-console', name: 'Sci-Fi', icon: 'fa-microchip' },
  { id: '8bit-game', name: '8-bit', icon: 'fa-gamepad' },
  { id: 'minimal-audio', name: 'Minimal', icon: 'fa-waveform' },
  { id: 'water-ripple', name: 'Water', icon: 'fa-water' },
  { id: 'fire-visualizer', name: 'Fire', icon: 'fa-fire' },
];

const ThemeSelector = ({ currentTheme, onThemeChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="px-4 py-2 bg-white/10 backdrop-blur rounded-lg hover:bg-white/20 transition-all flex items-center gap-2"
      >
        <i className="fas fa-palette"></i>
        <span className="hidden sm:inline">Theme</span>
      </button>
      
      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-black/90 backdrop-blur-lg rounded-lg shadow-xl z-50 max-h-96 overflow-y-auto">
          {themes.map(theme => (
            <button
              key={theme.id}
              onClick={() => {
                onThemeChange(theme.id);
                setIsOpen(false);
              }}
              className={`w-full text-left px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2 text-sm ${
                currentTheme === theme.id ? 'bg-white/20' : ''
              }`}
            >
              <i className={`fas ${theme.icon}`}></i>
              {theme.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ThemeSelector;