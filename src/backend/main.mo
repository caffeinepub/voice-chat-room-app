import Time "mo:core/Time";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Set "mo:core/Set";
import Iter "mo:core/Iter";
import Order "mo:core/Order";

actor {
  type RoomID = Nat;
  type UserID = Text; // Internet Identity derived user ID

  type ChatRoomInternal = {
    id : RoomID;
    name : Text;
    description : Text;
    createdAt : Time.Time;
    participants : Set.Set<UserID>;
  };

  type ChatRoomView = {
    id : RoomID;
    name : Text;
    description : Text;
    createdAt : Time.Time;
    participants : [UserID];
  };

  let chatRooms = Map.empty<RoomID, ChatRoomInternal>();
  var nextRoomId = 0;

  func toChatRoomView(room : ChatRoomInternal) : ChatRoomView {
    {
      id = room.id;
      name = room.name;
      description = room.description;
      createdAt = room.createdAt;
      participants = room.participants.toArray();
    };
  };

  func compareChatRoomByName(a : ChatRoomView, b : ChatRoomView) : Order.Order {
    Text.compare(a.name, b.name);
  };

  public shared ({ caller }) func createChatRoom(name : Text, description : Text) : async RoomID {
    let roomId = nextRoomId;
    let newRoom : ChatRoomInternal = {
      id = roomId;
      name;
      description;
      createdAt = Time.now();
      participants = Set.empty<UserID>();
    };
    chatRooms.add(roomId, newRoom);
    nextRoomId += 1;
    roomId;
  };

  public query ({ caller }) func getAllRooms() : async [ChatRoomView] {
    let rooms = chatRooms.values().toArray();
    let mappedRooms = rooms.map(toChatRoomView);
    mappedRooms.sort(compareChatRoomByName);
  };

  public query ({ caller }) func getRoomDetails(roomId : RoomID) : async ?ChatRoomView {
    switch (chatRooms.get(roomId)) {
      case (null) { null };
      case (?room) { ?toChatRoomView(room) };
    };
  };

  public shared ({ caller }) func joinRoom(roomId : RoomID, userId : UserID) : async Bool {
    switch (chatRooms.get(roomId)) {
      case (null) { false };
      case (?room) {
        let participants = room.participants;
        participants.add(userId);
        let updatedRoom = {
          id = room.id;
          name = room.name;
          description = room.description;
          createdAt = room.createdAt;
          participants;
        };
        chatRooms.add(roomId, updatedRoom);
        true;
      };
    };
  };

  public shared ({ caller }) func leaveRoom(roomId : RoomID, userId : UserID) : async Bool {
    switch (chatRooms.get(roomId)) {
      case (null) { false };
      case (?room) {
        if (not room.participants.contains(userId)) { return false };
        let participants = room.participants;
        participants.remove(userId);
        let updatedRoom = {
          id = room.id;
          name = room.name;
          description = room.description;
          createdAt = room.createdAt;
          participants;
        };
        chatRooms.add(roomId, updatedRoom);
        true;
      };
    };
  };
};
