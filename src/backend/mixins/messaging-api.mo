import Types "../types/messaging";
import MessagingLib "../lib/messaging";
import List "mo:core/List";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";

mixin (
  messages : List.List<Types.Message>,
  conversations : Map.Map<Types.ConversationId, Types.Conversation>,
  deletedConversations : Map.Map<Principal, List.List<Types.ConversationId>>,
  nextMessageIdCounter : List.List<Nat>,
) {
  /// Send a text message to a recipient identified by Principal.
  /// Returns the sent message.
  public shared ({ caller }) func sendMessage(
    recipient : Principal,
    content : Text,
  ) : async Types.Message {
    if (caller.isAnonymous()) Runtime.trap("Anonymous callers cannot send messages");
    if (content == "") Runtime.trap("Message content cannot be empty");
    let nextId = nextMessageIdCounter.at(0);
    let msg = MessagingLib.sendMessage(messages, conversations, nextId, caller, recipient, content);
    nextMessageIdCounter.put(0, nextId + 1);
    msg;
  };

  /// Get full message history for a conversation with the given participant.
  public query ({ caller }) func getMessages(
    otherParticipant : Principal,
  ) : async [Types.Message] {
    let convId = MessagingLib.conversationId(caller, otherParticipant);
    MessagingLib.getMessages(messages, convId);
  };

  /// Get messages newer than `sinceTimestamp` (nanoseconds) for a conversation.
  /// Used for real-time polling.
  public query ({ caller }) func getNewMessages(
    otherParticipant : Principal,
    sinceTimestamp : Int,
  ) : async [Types.Message] {
    let convId = MessagingLib.conversationId(caller, otherParticipant);
    MessagingLib.getNewMessages(messages, convId, sinceTimestamp);
  };

  /// Get all conversations for the caller, sorted by most recent message first.
  public query ({ caller }) func getConversations() : async [Types.Conversation] {
    MessagingLib.getConversations(conversations, caller);
  };

  /// Delete a conversation from the caller's view.
  public shared ({ caller }) func deleteConversation(
    otherParticipant : Principal,
  ) : async () {
    if (caller.isAnonymous()) Runtime.trap("Anonymous callers cannot delete conversations");
    let convId = MessagingLib.conversationId(caller, otherParticipant);
    MessagingLib.deleteConversation(messages, conversations, deletedConversations, caller, convId);
  };
};
