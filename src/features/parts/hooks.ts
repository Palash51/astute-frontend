import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { qk } from '@/lib/query-keys';
import { createCtlPart, updateCtlPart, deletePart, getPartById, createAssemblyPart, updateAssemblyPart } from './mutations';
import type { CtlCreateInput, CtlUpdateInput, AssemblyCreateInput, AssemblyUpdateInput } from './validation';
import type { Part, Paginated } from './types';
import { ApiError, apiFetch } from '@/api/fetcher';

export function useCreateCtlPart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCtlPart,
    onSuccess: (newPart) => {
      // Invalidate CTL parts queries
      queryClient.invalidateQueries({ queryKey: ['parts'] });
      toast.success('Part created successfully');
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        switch (error.status) {
          case 409:
            if (error.code === 'DUPLICATE_PART') {
              toast.error('Duplicate Part Number', {
                description: error.message,
              });
            } else {
              toast.error('Conflict', { description: error.message });
            }
            break;
          case 400:
          case 422:
            toast.error('Invalid Data', {
              description: error.message || 'Please check your input and try again.',
            });
            break;
          default:
            toast.error('Failed to Create Part', {
              description: error.getUserMessage(),
            });
        }
      } else {
        toast.error('Failed to Create Part', {
          description: 'An unexpected error occurred.',
        });
      }
    },
  });
}

export function useCreateAssemblyPart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAssemblyPart,
    onSuccess: (newAssembly) => {
      // Invalidate Assembly parts queries
      queryClient.invalidateQueries({ queryKey: ['parts'] });
      toast.success('Assembly created successfully');
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        switch (error.status) {
          case 409:
            if (error.code === 'DUPLICATE_PART') {
              toast.error('Duplicate Part Number', {
                description: error.message,
              });
            } else {
              toast.error('Conflict', { description: error.message });
            }
            break;
          case 400:
            if (error.code === 'INVALID_CHILD_PART') {
              toast.error('Invalid Child Part', {
                description: error.message,
              });
            } else {
              toast.error('Invalid Data', {
                description: error.message || 'Please check your input and try again.',
              });
            }
            break;
          case 422:
            toast.error('Invalid Data', {
              description: error.message || 'Please check your input and try again.',
            });
            break;
          default:
            toast.error('Failed to Create Assembly', {
              description: error.getUserMessage(),
            });
        }
      } else {
        toast.error('Failed to Create Assembly', {
          description: 'An unexpected error occurred.',
        });
      }
    },
  });
}

export function useUpdateCtlPart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: CtlUpdateInput }) =>
      updateCtlPart(id, input),
    onSuccess: (updatedPart) => {
      // Invalidate parts queries
      queryClient.invalidateQueries({ queryKey: ['parts'] });
      toast.success('Part updated successfully');
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        switch (error.status) {
          case 412:
            // Handle stale version - this should be handled in the component
            break;
          case 409:
            if (error.code === 'DUPLICATE_PART') {
              toast.error('Duplicate Part Number', {
                description: error.message,
              });
            } else {
              toast.error('Conflict', { description: error.message });
            }
            break;
          case 400:
          case 422:
            toast.error('Invalid Data', {
              description: error.message || 'Please check your input and try again.',
            });
            break;
          case 404:
            toast.error('Part Not Found', {
              description: 'The part you are trying to update no longer exists.',
            });
            break;
          default:
            toast.error('Failed to Update Part', {
              description: error.getUserMessage(),
            });
        }
      } else {
        toast.error('Failed to Update Part', {
          description: 'An unexpected error occurred.',
        });
      }
    },
  });
}

export function useUpdateAssemblyPart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: AssemblyUpdateInput }) =>
      updateAssemblyPart(id, input),
    onSuccess: (updatedAssembly) => {
      // Invalidate assembly queries
      queryClient.invalidateQueries({ queryKey: ['parts'] });
      toast.success('Assembly updated successfully');
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        switch (error.status) {
          case 412:
            // Handle stale version - this should be handled in the component
            break;
          case 409:
            if (error.code === 'DUPLICATE_PART') {
              toast.error('Duplicate Part Number', {
                description: error.message,
              });
            } else {
              toast.error('Conflict', { description: error.message });
            }
            break;
          case 400:
          case 422:
            toast.error('Invalid Data', {
              description: error.message || 'Please check your input and try again.',
            });
            break;
          case 404:
            toast.error('Assembly Not Found', {
              description: 'The assembly you are trying to update no longer exists.',
            });
            break;
          default:
            toast.error('Failed to Update Assembly', {
              description: error.getUserMessage(),
            });
        }
      } else {
        toast.error('Failed to Update Assembly', {
          description: 'An unexpected error occurred.',
        });
      }
    },
  });
}

export function useDeletePart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deletePart,
    onSuccess: () => {
      // Invalidate parts queries
      queryClient.invalidateQueries({ queryKey: ['parts'] });
      toast.success('Part deleted successfully');
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        switch (error.status) {
          case 409:
            if (error.code === 'PART_IN_USE') {
              toast.error('Cannot Delete Part', {
                description: error.message,
              });
            } else {
              toast.error('Conflict', { description: error.message });
            }
            break;
          case 404:
            toast.error('Part Not Found', {
              description: 'The part you are trying to delete no longer exists.',
            });
            break;
          default:
            toast.error('Failed to Delete Part', {
              description: error.getUserMessage(),
            });
        }
      } else {
        toast.error('Failed to Delete Part', {
          description: 'An unexpected error occurred.',
        });
      }
    },
  });
}

export function usePartById(id: string, enabled = true) {
  return useQuery({
    queryKey: qk.part(id),
    queryFn: () => getPartById(id),
    enabled: enabled && Boolean(id),
    staleTime: 30_000,
    retry: (failureCount, error) => {
      if (error instanceof ApiError) {
        if (error.status >= 400 && error.status < 500) {
          return false;
        }
      }
      return failureCount < 2;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
} 