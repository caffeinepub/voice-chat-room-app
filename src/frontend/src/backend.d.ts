import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface ChatRoomView {
    id: RoomID;
    participants: Array<UserID>;
    name: string;
    createdAt: Time;
    description: string;
}
export type RoomID = bigint;
export type Time = bigint;
export type UserID = string;
export interface backendInterface {
    createChatRoom(name: string, description: string): Promise<RoomID>;
    getAllRooms(): Promise<Array<ChatRoomView>>;
    getRoomDetails(roomId: RoomID): Promise<ChatRoomView | null>;
    joinRoom(roomId: RoomID, userId: UserID): Promise<boolean>;
    leaveRoom(roomId: RoomID, userId: UserID): Promise<boolean>;
}
