import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { ChatRoomView, RoomID, UserID } from '../backend';

export function useGetAllRooms() {
  const { actor, isFetching } = useActor();

  return useQuery<ChatRoomView[]>({
    queryKey: ['rooms'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllRooms();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 5000, // Refresh every 5 seconds to get updated participant counts
  });
}

export function useGetRoomDetails(roomId: RoomID | undefined) {
  const { actor, isFetching } = useActor();

  return useQuery<ChatRoomView | null>({
    queryKey: ['room', roomId?.toString()],
    queryFn: async () => {
      if (!actor || roomId === undefined) return null;
      return actor.getRoomDetails(roomId);
    },
    enabled: !!actor && !isFetching && roomId !== undefined,
    refetchInterval: 3000, // Refresh every 3 seconds for real-time participant updates
  });
}

export function useCreateRoom() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ name, description }: { name: string; description: string }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.createChatRoom(name, description);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
    },
  });
}

export function useJoinRoom() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ roomId, userId }: { roomId: RoomID; userId: UserID }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.joinRoom(roomId, userId);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      queryClient.invalidateQueries({ queryKey: ['room', variables.roomId.toString()] });
    },
  });
}

export function useLeaveRoom() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ roomId, userId }: { roomId: RoomID; userId: UserID }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.leaveRoom(roomId, userId);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      queryClient.invalidateQueries({ queryKey: ['room', variables.roomId.toString()] });
    },
  });
}
