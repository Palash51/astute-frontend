export type PartType = 'CTL' | 'ASSEMBLY';

export interface Part {
  id: string;
  part_no: string;
  description: string;
  part_type: PartType;
  part_weight?: number | null;

  // CTL only (nullable for assemblies)
  section?: string | null;
  thickness?: number | null;
  cut_length_mm?: number | null;

  // Assembly only (nullable for CTL parts)
  bom_items?: BomItem[] | null;

  updated_at?: string;
  created_at?: string;
  version?: number;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  page_size: number;
  total: number;
}

export interface BomItem {
  child_id: string;
  child_part_no: string;
  child_type: PartType;
  quantity: number;
}

// Query params for listing parts
export type SortBy = 'part_no' | 'description' | 'updated_at';
export type SortOrder = 'asc' | 'desc';

export interface PartsListParams {
  q?: string;
  type?: PartType;
  page?: number;
  pageSize?: number;
  sortBy?: SortBy;
  order?: SortOrder;
}
