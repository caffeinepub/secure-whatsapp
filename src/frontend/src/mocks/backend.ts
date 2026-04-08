import type { backendInterface } from "../backend";
import type { Principal } from "@icp-sdk/core/principal";

const makePrincipal = (text: string): Principal =>
  ({ toText: () => text, _isPrincipal: true } as unknown as Principal);

const alicePrincipal = makePrincipal("aaaaa-aa");
const bobPrincipal = makePrincipal("bbbbb-bb");
const selfPrincipal = makePrincipal("p_id:8g6f9h7j2k3l1m4");

const now = BigInt(Date.now()) * BigInt(1_000_000);
const min = BigInt(60_000_000_000);

const sampleMessages = [
  {
    id: BigInt(1),
    content: "Hey Alice, checking in on the project status.",
    sender: selfPrincipal,
    conversationId: "conv-alice",
    timestamp: now - min * BigInt(30),
  },
  {
    id: BigInt(2),
    content: "Hi! All good here, just waiting on final designs.",
    sender: alicePrincipal,
    conversationId: "conv-alice",
    timestamp: now - min * BigInt(25),
  },
  {
    id: BigInt(3),
    content: "Perfect, let me know if you need any input.",
    sender: selfPrincipal,
    conversationId: "conv-alice",
    timestamp: now - min * BigInt(20),
  },
  {
    id: BigInt(4),
    content: "Will do! Almost there.",
    sender: alicePrincipal,
    conversationId: "conv-alice",
    timestamp: now - min * BigInt(10),
  },
];

const sampleConversations = [
  {
    id: "conv-alice",
    participants: [selfPrincipal, alicePrincipal],
    lastMessage: sampleMessages[3],
    lastUpdated: now - min * BigInt(10),
  },
  {
    id: "conv-bob",
    participants: [selfPrincipal, bobPrincipal],
    lastMessage: {
      id: BigInt(5),
      content: "Hey, let's sync up tomorrow.",
      sender: bobPrincipal,
      conversationId: "conv-bob",
      timestamp: now - min * BigInt(60),
    },
    lastUpdated: now - min * BigInt(60),
  },
];

export const mockBackend: backendInterface = {
  getConversations: async () => sampleConversations,
  getMessages: async (_otherParticipant: Principal) => sampleMessages,
  getNewMessages: async (_otherParticipant: Principal, _sinceTimestamp: bigint) => [],
  sendMessage: async (_recipient: Principal, content: string) => ({
    id: BigInt(99),
    content,
    sender: selfPrincipal,
    conversationId: "conv-alice",
    timestamp: BigInt(Date.now()) * BigInt(1_000_000),
  }),
  deleteConversation: async (_otherParticipant: Principal) => undefined,
};
