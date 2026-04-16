// =============================================================================
// Campaign Hooks - Custom Hook Pattern
// TanStack Query hooks for campaign data fetching and mutations
// =============================================================================

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { campaignApi } from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import { createLogger } from "../utils/logger";

const logger = createLogger("useCampaigns");

// Query keys for cache management
export const campaignKeys = {
  all: ["campaigns"] as const,
  detail: (id: string) => ["campaigns", id] as const,
  dashboard: (id: string) => ["campaigns", id, "dashboard"] as const,
};

/**
 * Fetches the list of all campaigns for the authenticated user.
 */
export function useCampaigns() {
  return useQuery({
    queryKey: campaignKeys.all,
    queryFn: async () => {
      logger.info("Fetching campaigns");
      return campaignApi.list();
    },
    staleTime: 30_000, // 30 seconds
  });
}

/**
 * Mutation to create a new campaign.
 * Automatically injects owner_id from the authenticated user.
 * Invalidates the campaigns list cache on success.
 */
export function useCreateCampaign() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: (params: { title: string }) => {
      if (!user?.id) {
        return Promise.reject(new Error("User not authenticated"));
      }
      logger.info("Creating campaign", params.title);
      return campaignApi.create({ owner_id: user.id, title: params.title });
    },
    onSuccess: () => {
      logger.info("Campaign created, invalidating cache");
      queryClient.invalidateQueries({ queryKey: campaignKeys.all });
    },
    onError: (error) => {
      logger.error("Failed to create campaign", error);
    },
  });
}
