import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: (failureCount) => {
        // Default retry logic - let individual hooks override this if needed
        return failureCount < 2;
      },
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      refetchOnWindowFocus: true, // Retry on window focus
      refetchOnReconnect: true, // Retry when network reconnects
      refetchOnMount: true, // Refetch when component mounts
    },
  },
});
