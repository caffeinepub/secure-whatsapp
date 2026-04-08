import { useActor } from "@caffeineai/core-infrastructure";
import { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type { Conversation, Message } from "../backend.d.ts";
import { useAuth } from "./useAuth";

function useActorInstance() {
  return useActor(createActor);
}

export function useConversations() {
  const { actor, isFetching } = useActorInstance();
  const { isAuthenticated } = useAuth();

  return useQuery<Conversation[]>({
    queryKey: ["conversations"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getConversations();
    },
    enabled: !!actor && !isFetching && isAuthenticated,
    refetchInterval: 5000,
  });
}

export function useMessages(otherPrincipalText: string | null) {
  const { actor, isFetching } = useActorInstance();
  const { isAuthenticated } = useAuth();

  return useQuery<Message[]>({
    queryKey: ["messages", otherPrincipalText],
    queryFn: async () => {
      if (!actor || !otherPrincipalText) return [];
      const principal = Principal.fromText(otherPrincipalText);
      return actor.getMessages(principal);
    },
    enabled: !!actor && !isFetching && isAuthenticated && !!otherPrincipalText,
    refetchInterval: 2000,
  });
}

export function useSendMessage() {
  const { actor } = useActorInstance();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      recipientPrincipalText,
      content,
    }: {
      recipientPrincipalText: string;
      content: string;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      const principal = Principal.fromText(recipientPrincipalText);
      return actor.sendMessage(principal, content);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["messages", variables.recipientPrincipalText],
      });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
}

export function useDeleteConversation() {
  const { actor } = useActorInstance();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (otherPrincipalText: string) => {
      if (!actor) throw new Error("Actor not ready");
      const principal = Principal.fromText(otherPrincipalText);
      return actor.deleteConversation(principal);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
}
