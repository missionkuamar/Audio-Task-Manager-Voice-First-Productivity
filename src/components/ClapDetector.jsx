import React, { useEffect, useRef, useState } from 'react';

const ClapDetector = ({ onClapDetected, addLog }) => {
  const [bursts, setBursts] = useState([]);
  const audioContextRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const lastClapTimeRef = useRef(0);

  useEffect(() => {
    let analyser;
    let source;
    let animationId;

    const initAudio = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
        
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        audioContextRef.current = new AudioCtx();
        analyser = audioContextRef.current.createAnalyser();
        analyser.fftSize = 256;
        
        source = audioContextRef.current.createMediaStreamSource(stream);
        source.connect(analyser);
        
        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        
        const detectClap = () => {
          analyser.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
          }
          const avg = sum / dataArray.length;
          
          // Clap detection: sudden high amplitude spike
          const now = Date.now();
          if (avg > 180 && now - lastClapTimeRef.current > 800) {
            lastClapTimeRef.current = now;
            onClapDetected();
            addLog('👏 Clap detected! Completed current task');
            createBurstEffect();
          }
          
          animationId = requestAnimationFrame(detectClap);
        };
        
        await audioContextRef.current.resume();
        detectClap();
      } catch (err) {
        console.log('Microphone access denied or error:', err);
        addLog('Microphone access needed for clap detection');
      }
    };
    
    initAudio();
    
    return () => {
      if (animationId) cancelAnimationFrame(animationId);
      if (source) source.disconnect();
      if (analyser) analyser.disconnect();
      if (audioContextRef.current) audioContextRef.current.close();
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [onClapDetected, addLog]);

  const createBurstEffect = () => {
    const id = Date.now();
    setBursts(prev => [...prev, { id, x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight }]);
    setTimeout(() => {
      setBursts(prev => prev.filter(b => b.id !== id));
    }, 600);
  };

  return (
    <>
      {bursts.map(burst => (
        <div
          key={burst.id}
          className="clap-burst fixed pointer-events-none text-4xl"
          style={{ left: burst.x, top: burst.y }}
        >
          👏✨
        </div>
      ))}
      <div className="hidden">
        {/* Hidden indicator - clap detection active */}
      </div>
    </>
  );
};

export default ClapDetector;