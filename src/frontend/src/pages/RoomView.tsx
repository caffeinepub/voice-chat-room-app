import { useParams, useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useGetRoomDetails, useJoinRoom, useLeaveRoom } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useWebRTC } from '../hooks/useWebRTC';
import { ParticipantList } from '../components/ParticipantList';
import { VoiceControls } from '../components/VoiceControls';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { ArrowLeft, Loader2, LogIn, Users } from 'lucide-react';
import { toast } from 'sonner';

export default function RoomView() {
  const { roomId } = useParams({ from: '/room/$roomId' });
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: room, isLoading } = useGetRoomDetails(BigInt(roomId));
  const joinRoom = useJoinRoom();
  const leaveRoom = useLeaveRoom();
  const [isInRoom, setIsInRoom] = useState(false);

  const userId = identity?.getPrincipal().toString() || '';
  const isAuthenticated = identity && !identity.getPrincipal().isAnonymous();

  const {
    localStream,
    remoteStreams,
    isMuted,
    toggleMute,
    isConnecting,
    error: webrtcError,
    initializeWebRTC,
    cleanup,
  } = useWebRTC(roomId, userId, isInRoom);

  useEffect(() => {
    if (room && userId) {
      const userInRoom = room.participants.includes(userId);
      setIsInRoom(userInRoom);
    }
  }, [room, userId]);

  const handleJoinRoom = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to join the room');
      return;
    }

    try {
      const success = await joinRoom.mutateAsync({
        roomId: BigInt(roomId),
        userId,
      });

      if (success) {
        setIsInRoom(true);
        await initializeWebRTC();
        toast.success('Joined room successfully!');
      } else {
        toast.error('Failed to join room');
      }
    } catch (error) {
      toast.error('Error joining room');
      console.error('Error joining room:', error);
    }
  };

  const handleLeaveRoom = async () => {
    try {
      cleanup();
      const success = await leaveRoom.mutateAsync({
        roomId: BigInt(roomId),
        userId,
      });

      if (success) {
        setIsInRoom(false);
        toast.success('Left room successfully');
      }
    } catch (error) {
      toast.error('Error leaving room');
      console.error('Error leaving room:', error);
    }
  };

  useEffect(() => {
    return () => {
      if (isInRoom) {
        cleanup();
      }
    };
  }, [isInRoom, cleanup]);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <h3 className="text-xl font-semibold mb-2">Room not found</h3>
          <p className="text-muted-foreground mb-6">
            This room doesn't exist or has been deleted.
          </p>
          <Button onClick={() => navigate({ to: '/' })} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Rooms
          </Button>
        </div>
      </div>
    );
  }

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-5xl mx-auto">
        <Button
          onClick={() => navigate({ to: '/' })}
          variant="ghost"
          className="mb-6 hover:bg-accent"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Rooms
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <CardTitle className="text-2xl mb-2">{room.name}</CardTitle>
                    <CardDescription className="text-base">
                      {room.description || 'No description provided'}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-orange-500/20 to-amber-600/20 border border-orange-500/30">
                    <Users className="w-4 h-4 text-orange-400" />
                    <span className="text-sm font-medium text-orange-400">
                      {room.participants.length}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mt-4">
                  Created {formatDate(room.createdAt)}
                </p>
              </CardHeader>
              <CardContent>
                {!isAuthenticated ? (
                  <div className="text-center py-8">
                    <LogIn className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold mb-2">Login Required</h3>
                    <p className="text-muted-foreground mb-4">
                      Please login to join this voice chat room
                    </p>
                  </div>
                ) : !isInRoom ? (
                  <div className="text-center py-8">
                    <Button
                      onClick={handleJoinRoom}
                      disabled={joinRoom.isPending}
                      size="lg"
                      className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white shadow-lg"
                    >
                      {joinRoom.isPending ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          Joining...
                        </>
                      ) : (
                        <>
                          <Users className="w-5 h-5 mr-2" />
                          Join Room
                        </>
                      )}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {webrtcError && (
                      <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                        {webrtcError}
                      </div>
                    )}
                    {isConnecting && (
                      <div className="flex items-center justify-center gap-2 text-muted-foreground">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Connecting to voice chat...</span>
                      </div>
                    )}
                    <VoiceControls
                      isMuted={isMuted}
                      onToggleMute={toggleMute}
                      localStream={localStream}
                    />
                    <div className="flex justify-center">
                      <Button
                        onClick={handleLeaveRoom}
                        disabled={leaveRoom.isPending}
                        variant="outline"
                        className="border-destructive/30 text-destructive hover:bg-destructive/10"
                      >
                        {leaveRoom.isPending ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Leaving...
                          </>
                        ) : (
                          'Leave Room'
                        )}
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <ParticipantList
              participants={room.participants}
              remoteStreams={remoteStreams}
              currentUserId={userId}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
