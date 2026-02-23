import { useState } from 'react';
import { useCreateRoom } from '../hooks/useQueries';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface CreateRoomFormProps {
  onSuccess?: () => void;
}

export function CreateRoomForm({ onSuccess }: CreateRoomFormProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const createRoom = useCreateRoom();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error('Please enter a room name');
      return;
    }

    try {
      await createRoom.mutateAsync({ name: name.trim(), description: description.trim() });
      toast.success('Room created successfully!');
      setName('');
      setDescription('');
      onSuccess?.();
    } catch (error) {
      toast.error('Failed to create room');
      console.error('Error creating room:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Room Name *</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter room name"
          maxLength={50}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What's this room about?"
          maxLength={200}
          rows={3}
        />
      </div>
      <Button
        type="submit"
        disabled={createRoom.isPending}
        className="w-full bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white"
      >
        {createRoom.isPending ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Creating...
          </>
        ) : (
          'Create Room'
        )}
      </Button>
    </form>
  );
}
