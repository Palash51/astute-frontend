import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { apiFetch, ApiError } from '@/api/fetcher';
import { qk } from '@/lib/query-keys';
import type { Paginated, Part, PartsListParams, PartType, SortBy, SortOrder } from './types';

// Type-safe environment variable access
const USE_MOCK = (() => {
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    return (import.meta.env as Record<string, string>).VITE_USE_API_MOCK === 'true';
  }
  return false;
})();

function getSortableValue(part: Part, sortBy: SortBy): string | number {
  switch (sortBy) {
    case 'part_no':
      return part.part_no;
    case 'description':
      return part.description;
    case 'updated_at':
      return part.updated_at ?? '';
    default:
      return '';
  }
}

async function fetchPartsFromAPI({
  q = '',
  type = 'CTL',
  page = 1,
  pageSize = 10,
  sortBy = 'part_no',
  order = 'asc',
}: PartsListParams): Promise<Paginated<Part>> {
  const queryParams = new URLSearchParams({
    ...(q ? { search: q } : {}),
    ...(type ? { type } : {}),
    page: String(page),
    page_size: String(pageSize),
    sort_by: sortBy,
    order,
  }).toString();

  return apiFetch<Paginated<Part>>(`/api/v1/parts?${queryParams}`);
}

export function usePartsList(params: {
  q?: string;
  type: PartType;
  page: number;
  pageSize: number;
  sortBy: SortBy;
  order: SortOrder;
}) {
  const { q = '', type, page, pageSize, sortBy, order } = params;

  const query = useQuery({
    queryKey: qk.parts({ q, type, page, pageSize, sortBy, order }),
    queryFn: async () => {
      if (USE_MOCK) {
        // Simple mock simulation for development - remove this when API is ready
        await new Promise((r) => setTimeout(r, 200));
        
        // Fallback mock data only for development
        const mockData = [
          {
            id: 'p1',
            part_no: 'P1001',
            description: 'Steel Section A',
            part_type: 'CTL' as const,
            section: 'H-100',
            thickness: 10,
            cut_length_mm: 600,
            part_weight: 15.5,
            version: 1,
            created_at: '2024-01-15T10:00:00Z',
            updated_at: '2024-01-15T10:00:00Z',
          },
          {
            id: 'p2',
            part_no: 'P1002',
            description: 'Plate B',
            part_type: 'CTL' as const,
            section: 'P-200',
            thickness: 8,
            cut_length_mm: 400,
            part_weight: 12.3,
            version: 2,
            created_at: '2024-01-16T11:00:00Z',
            updated_at: '2024-01-16T14:30:00Z',
          },
          {
            id: 'a1',
            part_no: 'A2001',
            description: 'Frame Assembly',
            part_type: 'ASSEMBLY' as const,
            part_weight: 15,
            version: 1,
            created_at: '2024-01-20T08:00:00Z',
            updated_at: '2024-01-20T08:00:00Z',
          },
        ];

        const filteredData = mockData.filter(part => 
          part.part_type === type &&
          (q ? part.part_no.toLowerCase().includes(q.toLowerCase()) || 
                part.description.toLowerCase().includes(q.toLowerCase()) : true)
        );

        return {
          items: filteredData,
          page,
          page_size: pageSize,
          total: filteredData.length,
        };
      }

      return fetchPartsFromAPI({ q, type, page, pageSize, sortBy, order });
    },
    placeholderData: (previousData) => previousData,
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
      let message = 'Failed to load parts';
      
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
