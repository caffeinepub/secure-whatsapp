import type { Principal } from "@icp-sdk/core/principal";

export type {
  Message,
  Conversation,
  ConversationId,
  Time,
} from "../backend.d.ts";

export interface ChatContact {
  principalId: string;
  principal: Principal;
  displayName: string;
  lastSeen?: string;
}

export interface UIMessage {
  id: string;
  content: string;
  senderPrincipal: string;
  timestamp: bigint;
  isMine: boolean;
}

export interface UIConversation {
  id: string;
  otherPrincipal: string;
  displayName: string;
  lastMessage?: string;
  lastUpdated: bigint;
  unread?: boolean;
}
