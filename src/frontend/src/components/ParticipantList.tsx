import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Users } from 'lucide-react';
import { useAudioLevelDetection } from '../hooks/useAudioLevelDetection';

interface ParticipantListProps {
  participants: string[];
  remoteStreams: Map<string, MediaStream>;
  currentUserId: string;
}

export function ParticipantList({ participants, remoteStreams, currentUserId }: ParticipantListProps) {
  const speakingUsers = useAudioLevelDetection(remoteStreams);

  const formatUserId = (userId: string) => {
    if (userId === currentUserId) return 'You';
    return `${userId.slice(0, 5)}...${userId.slice(-3)}`;
  };

  return (
    <Card className="border-border/50 bg-card/80 backdrop-blur-sm sticky top-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="w-5 h-5" />
          Participants ({participants.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {participants.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No participants yet</p>
          ) : (
            participants.map((participant) => {
              const isSpeaking = speakingUsers.has(participant);
              const isCurrentUser = participant === currentUserId;

              return (
                <div
                  key={participant}
                  className={`flex items-center gap-3 p-3 rounded-lg transition-all ${
                    isSpeaking
                      ? 'bg-gradient-to-r from-orange-500/20 to-amber-600/20 border border-orange-500/30'
                      : 'bg-accent/30'
                  }`}
                >
                  <div className="relative">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src="/assets/generated/user-avatar.dim_128x128.png" />
                      <AvatarFallback className="bg-gradient-to-br from-orange-500 to-amber-600 text-white text-sm">
                        {participant.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    {isSpeaking && (
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-orange-500 rounded-full border-2 border-background animate-pulse" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{formatUserId(participant)}</p>
                    {isSpeaking && (
                      <p className="text-xs text-orange-400">Speaking...</p>
                    )}
                  </div>
                  {isCurrentUser && (
                    <Badge variant="secondary" className="text-xs">
                      You
                    </Badge>
                  )}
                </div>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
}
