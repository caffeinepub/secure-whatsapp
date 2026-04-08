import Types "../types/messaging";
import List "mo:core/List";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Int "mo:core/Int";

module {
  public type ConversationId = Types.ConversationId;
  public type Message = Types.Message;
  public type Conversation = Types.Conversation;

  /// Build a canonical ConversationId from two principals (order-independent)
  public func conversationId(a : Principal, b : Principal) : ConversationId {
    let aText = a.toText();
    let bText = b.toText();
    if (aText < bText) {
      aText # ":" # bText;
    } else {
      bText # ":" # aText;
    };
  };

  /// Send a message from `sender` to `recipient`, creating the conversation if needed.
  /// Returns the new message.
  public func sendMessage(
    messages : List.List<Message>,
    conversations : Map.Map<ConversationId, Conversation>,
    nextId : Nat,
    sender : Principal,
    recipient : Principal,
    content : Text,
  ) : Message {
    let convId = conversationId(sender, recipient);
    let now = Time.now();
    let msg : Message = {
      id = nextId;
      conversationId = convId;
      sender = sender;
      content = content;
      timestamp = now;
    };
    messages.add(msg);
    let conv : Conversation = {
      id = convId;
      participants = [sender, recipient];
      lastMessage = ?msg;
      lastUpdated = now;
    };
    conversations.add(convId, conv);
    msg;
  };

  /// Return all messages for a given conversation, ordered oldest-first.
  public func getMessages(
    messages : List.List<Message>,
    convId : ConversationId,
  ) : [Message] {
    messages.filter(func(m : Message) : Bool {
      m.conversationId == convId
    }).toArray();
  };

  /// Return messages for a conversation with timestamp strictly after `sinceTimestamp`.
  /// Used for real-time polling.
  public func getNewMessages(
    messages : List.List<Message>,
    convId : ConversationId,
    sinceTimestamp : Int,
  ) : [Message] {
    messages.filter(func(m : Message) : Bool {
      m.conversationId == convId and m.timestamp > sinceTimestamp
    }).toArray();
  };

  /// Return all conversations for a given principal, sorted by most recent message descending.
  public func getConversations(
    conversations : Map.Map<ConversationId, Conversation>,
    user : Principal,
  ) : [Conversation] {
    let userConvs = conversations.values().filter(func(c : Conversation) : Bool {
      c.participants.find(func(p : Principal) : Bool { Principal.equal(p, user) }) != null
    }).toArray();
    userConvs.sort(func(a : Conversation, b : Conversation) : { #less; #equal; #greater } {
      Int.compare(b.lastUpdated, a.lastUpdated)
    });
  };

  /// Delete a conversation from the caller's view.
  /// Purges conversation and all its messages from the shared store when all participants have deleted.
  public func deleteConversation(
    messages : List.List<Message>,
    conversations : Map.Map<ConversationId, Conversation>,
    deleted : Map.Map<Principal, List.List<ConversationId>>,
    caller : Principal,
    convId : ConversationId,
  ) : () {
    // Track that this caller has deleted this conversation
    let callerDeleted = switch (deleted.get(caller)) {
      case (?list) { list };
      case null {
        let newList = List.empty<ConversationId>();
        deleted.add(caller, newList);
        newList;
      };
    };
    callerDeleted.add(convId);

    // Check if all participants have deleted — if so, purge from shared store
    switch (conversations.get(convId)) {
      case null { /* already purged */ };
      case (?conv) {
        let allDeleted = conv.participants.all(func(p : Principal) : Bool {
          switch (deleted.get(p)) {
            case null { false };
            case (?pDeleted) {
              pDeleted.find(func(id : ConversationId) : Bool { id == convId }) != null
            };
          };
        });
        if (allDeleted) {
          conversations.remove(convId);
          // Purge messages: filter out messages belonging to this conversation
          let remaining = messages.filter(func(m : Message) : Bool {
            m.conversationId != convId
          });
          messages.clear();
          messages.append(remaining);
          // Clean up deletion tracking for all participants
          conv.participants.forEach(func(p : Principal) {
            switch (deleted.get(p)) {
              case null {};
              case (?pDeleted) {
                let cleaned = pDeleted.filter(func(id : ConversationId) : Bool {
                  id != convId
                });
                pDeleted.clear();
                pDeleted.append(cleaned);
              };
            };
          });
        };
      };
    };
  };
};
