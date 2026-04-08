import Time "mo:core/Time";

module {
  public type ConversationId = Text; // canonical: sorted(p1.toText() # ":" # p2.toText())

  public type Message = {
    id : Nat;
    conversationId : ConversationId;
    sender : Principal;
    content : Text;
    timestamp : Time.Time; // nanoseconds
  };

  public type Conversation = {
    id : ConversationId;
    participants : [Principal];
    lastMessage : ?Message;
    lastUpdated : Time.Time;
  };
};
