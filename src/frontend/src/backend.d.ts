import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Message {
    id: bigint;
    content: string;
    sender: Principal;
    conversationId: ConversationId;
    timestamp: Time;
}
export type Time = bigint;
export interface Conversation {
    id: ConversationId;
    participants: Array<Principal>;
    lastMessage?: Message;
    lastUpdated: Time;
}
export type ConversationId = string;
export interface backendInterface {
    deleteConversation(otherParticipant: Principal): Promise<void>;
    getConversations(): Promise<Array<Conversation>>;
    getMessages(otherParticipant: Principal): Promise<Array<Message>>;
    getNewMessages(otherParticipant: Principal, sinceTimestamp: bigint): Promise<Array<Message>>;
    sendMessage(recipient: Principal, content: string): Promise<Message>;
}
