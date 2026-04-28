import React, { useEffect, useRef } from 'react';

const SoundWave = ({ intensity, ambientNoise, isListening, theme, pendingCount }) => {
  const bars = Array.from({ length: 20 }, (_, i) => i);
  
  // Calculate bar height based on pending tasks + ambient + listening state
  const getBarHeight = (index) => {
    let baseHeight = intensity * 80;
    const noiseFactor = ambientNoise * 40;
    const listenBoost = isListening ? 20 : 0;
    const wavePattern = Math.sin(index * 0.5) * 15;
    
    let height = baseHeight + noiseFactor + listenBoost + wavePattern;
    height = Math.min(120, Math.max(8, height));
    return height;
  };

  const getThemeColors = () => {
    const colorMap = {
      'vinyl-record': 'from-gray-400 to-gray-600',
      'sound-studio': 'from-blue-400 to-cyan-400',
      'nightclub': 'from-pink-500 to-purple-500',
      'radio-classic': 'from-amber-400 to-orange-400',
      'nature-sounds': 'from-emerald-400 to-green-500',
      'sci-fi-console': 'from-cyan-400 to-blue-500',
      '8bit-game': 'from-lime-400 to-green-500',
      'minimal-audio': 'from-gray-300 to-gray-500',
      'water-ripple': 'from-sky-400 to-blue-500',
      'fire-visualizer': 'from-red-500 to-orange-500',
    };
    return colorMap[theme] || 'from-blue-400 to-cyan-400';
  };

  return (
    <div className="flex flex-col items-center">
      <div className="flex items-center justify-center gap-1 h-48">
        {bars.map((_, index) => (
          <div
            key={index}
            className={`w-3 md:w-4 bg-gradient-to-t ${getThemeColors()} rounded-full transition-all duration-150`}
            style={{
              height: `${getBarHeight(index)}px`,
              opacity: 0.7 + (intensity * 0.3),
              animation: isListening ? 'wavePulse 1s ease-in-out infinite' : 'none',
              animationDelay: `${index * 0.05}s`,
            }}
          />
        ))}
      </div>
      <div className="mt-4 text-center">
        <div className="text-2xl font-bold">{pendingCount}</div>
        <div className="text-xs opacity-70">Pending Tasks</div>
        <div className="mt-2 text-xs opacity-50">
          <i className="fas fa-chart-line"></i> Wave height = task count
        </div>
      </div>
    </div>
  );
};

export default SoundWave;