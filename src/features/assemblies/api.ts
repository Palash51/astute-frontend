import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { apiFetch, ApiError } from '@/api/fetcher';
import { qk } from '@/lib/query-keys';
import type { BomItem } from '@/features/parts/types';

export function useBom(assemblyId: string, expandDepth = 1, enabled = true) {
  const query = useQuery({
    queryKey: qk.bom(assemblyId, expandDepth),
    queryFn: async () => {
      try {
        return await apiFetch<{ assembly_id: string; assembly_part_no: string; items: BomItem[] }>(
          `/api/v1/assemblies/${assemblyId}/bom?expandDepth=${expandDepth}`
        );
      } catch (error) {
        if (error instanceof ApiError) {
          throw error;
        }
        throw new ApiError(0, 'Failed to fetch BOM data', 'UNKNOWN_ERROR', error);
      }
    },
    enabled: Boolean(assemblyId) && enabled,
    staleTime: 30_000,
    retry: (failureCount, error) => {
      // Don't retry on client errors (4xx), only on server errors (5xx) and network errors
      if (error instanceof ApiError) {
        if (error.status >= 400 && error.status < 500) {
          return false;
        }
      }
      return failureCount < 2; // Retry up to 2 times
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
  });

  // Handle errors with toast notifications
  useEffect(() => {
    if (query.error) {
      let message = 'Failed to load BOM';
      
      if (query.error instanceof ApiError) {
        message = query.error.getUserMessage();
        
        // Show different toast types based on error severity
        if (query.error.status === 0) {
          // Network error
          toast.error('Connection Error', {
            description: 'Unable to connect to the server. Please check your network connection.',
            action: {
              label: 'Retry',
              onClick: () => query.refetch(),
            },
          });
        } else if (query.error.status >= 500) {
          // Server error
          toast.error('Server Error', {
            description: message,
            action: {
              label: 'Retry',
              onClick: () => query.refetch(),
            },
          });
        } else {
          // Client error
          toast.warning('Request Failed', {
            description: message,
          });
        }
      } else {
        toast.error('Error', {
          description: message,
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query.error, query.refetch]); // Intentionally excluding query to avoid unnecessary re-renders

  return query;
}
