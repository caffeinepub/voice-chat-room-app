import { useState, useEffect, useCallback, useRef } from 'react';

export function useWebRTC(roomId: string, userId: string, isInRoom: boolean) {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<Map<string, MediaStream>>(new Map());
  const [isMuted, setIsMuted] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const peerConnections = useRef<Map<string, RTCPeerConnection>>(new Map());
  const localStreamRef = useRef<MediaStream | null>(null);

  const initializeWebRTC = useCallback(async () => {
    if (!isInRoom || !userId) return;

    setIsConnecting(true);
    setError(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: false,
      });

      localStreamRef.current = stream;
      setLocalStream(stream);
      setIsConnecting(false);
    } catch (err) {
      console.error('Error accessing microphone:', err);
      setError('Failed to access microphone. Please check your permissions.');
      setIsConnecting(false);
    }
  }, [isInRoom, userId]);

  const toggleMute = useCallback(() => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
      }
    }
  }, []);

  const cleanup = useCallback(() => {
    // Stop all tracks in local stream
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
      setLocalStream(null);
    }

    // Close all peer connections
    peerConnections.current.forEach((pc) => pc.close());
    peerConnections.current.clear();

    // Clear remote streams
    setRemoteStreams(new Map());
    setIsMuted(false);
    setError(null);
  }, []);

  useEffect(() => {
    if (isInRoom && userId) {
      initializeWebRTC();
    }

    return () => {
      cleanup();
    };
  }, [isInRoom, userId, initializeWebRTC, cleanup]);

  return {
    localStream,
    remoteStreams,
    isMuted,
    toggleMute,
    isConnecting,
    error,
    initializeWebRTC,
    cleanup,
  };
}
