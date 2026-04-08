import Types "types/messaging";
import MessagingMixin "mixins/messaging-api";
import List "mo:core/List";
import Map "mo:core/Map";

actor {
  let messages = List.empty<Types.Message>();
  let conversations = Map.empty<Types.ConversationId, Types.Conversation>();
  let deletedConversations = Map.empty<Principal, List.List<Types.ConversationId>>();
  let nextMessageIdCounter = List.singleton<Nat>(0);

  include MessagingMixin(messages, conversations, deletedConversations, nextMessageIdCounter);
};
