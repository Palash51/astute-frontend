import type { PartsListParams } from '@/features/parts/types';

export const qk = {
  parts: (params: PartsListParams) => ['parts', params] as const,
  part: (id: string) => ['part', id] as const,
  bom: (assemblyId: string, expandDepth: number) => ['bom', { assemblyId, expandDepth }] as const,
};
