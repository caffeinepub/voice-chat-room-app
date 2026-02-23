import { useNavigate } from '@tanstack/react-router';
import type { ChatRoomView } from '../backend';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Users, Clock } from 'lucide-react';

interface RoomCardProps {
  room: ChatRoomView;
}

export function RoomCard({ room }: RoomCardProps) {
  const navigate = useNavigate();

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <Card
      className="cursor-pointer transition-all hover:shadow-lg hover:scale-[1.02] border-border/50 bg-card/80 backdrop-blur-sm hover:border-orange-500/30"
      onClick={() => navigate({ to: '/room/$roomId', params: { roomId: room.id.toString() } })}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-xl font-bold line-clamp-1">{room.name}</CardTitle>
          <Badge
            variant="secondary"
            className="bg-gradient-to-r from-orange-500/20 to-amber-600/20 text-orange-400 border-orange-500/30 shrink-0"
          >
            <Users className="w-3 h-3 mr-1" />
            {room.participants.length}
          </Badge>
        </div>
        <CardDescription className="line-clamp-2 min-h-[2.5rem]">
          {room.description || 'No description provided'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="w-4 h-4" />
          <span>Created {formatDate(room.createdAt)}</span>
        </div>
      </CardContent>
    </Card>
  );
}
