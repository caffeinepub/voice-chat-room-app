import { useState, useEffect, useRef } from 'react';

export function useAudioLevelDetection(remoteStreams: Map<string, MediaStream>) {
  const [speakingUsers, setSpeakingUsers] = useState<Set<string>>(new Set());
  const analyserNodes = useRef<Map<string, AnalyserNode>>(new Map());
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (remoteStreams.size === 0) {
      setSpeakingUsers(new Set());
      return;
    }

    // Create audio context if it doesn't exist
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }

    const audioContext = audioContextRef.current;

    // Set up analysers for each remote stream
    remoteStreams.forEach((stream, userId) => {
      if (!analyserNodes.current.has(userId)) {
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.8;

        const source = audioContext.createMediaStreamSource(stream);
        source.connect(analyser);

        analyserNodes.current.set(userId, analyser);
      }
    });

    // Remove analysers for streams that no longer exist
    analyserNodes.current.forEach((_, userId) => {
      if (!remoteStreams.has(userId)) {
        analyserNodes.current.delete(userId);
      }
    });

    // Monitor audio levels
    const checkAudioLevels = () => {
      const newSpeakingUsers = new Set<string>();
      const dataArray = new Uint8Array(128);

      analyserNodes.current.forEach((analyser, userId) => {
        analyser.getByteFrequencyData(dataArray);
        
        // Calculate average volume
        const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
        
        // Threshold for considering someone as speaking
        if (average > 20) {
          newSpeakingUsers.add(userId);
        }
      });

      setSpeakingUsers(newSpeakingUsers);
    };

    const intervalId = setInterval(checkAudioLevels, 100);

    return () => {
      clearInterval(intervalId);
    };
  }, [remoteStreams]);

  useEffect(() => {
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
      analyserNodes.current.clear();
    };
  }, []);

  return speakingUsers;
}
