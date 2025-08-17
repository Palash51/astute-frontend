import type { PartType } from '@/features/parts/types';

export interface BomResponse {
  assembly_id: string;
  assembly_part_no: string;
  items: {
    child_id: string;
    child_part_no: string;
    child_type: PartType;
    quantity: number;
  }[];
}
