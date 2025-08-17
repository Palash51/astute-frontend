import { apiFetch, ApiError } from '@/api/fetcher';
import type { Part } from './types';
import type { CtlCreateInput, CtlUpdateInput, AssemblyCreateInput, AssemblyUpdateInput } from './validation';

// Create CTL Part
export async function createCtlPart(input: CtlCreateInput): Promise<Part> {
  const payload = {
    ...input,
    part_type: 'CTL' as const,
  };

  try {
    return await apiFetch<Part>('/api/v1/parts', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(0, 'Failed to create part', 'UNKNOWN_ERROR', error);
  }
}

// Create Assembly Part
export async function createAssemblyPart(input: AssemblyCreateInput): Promise<Part> {
  const payload = {
    part_no: input.part_no,
    description: input.description,
    part_type: 'ASSEMBLY' as const,
    part_weight: input.part_weight,
    bom_items: input.bom_items,
  };

  try {
    return await apiFetch<Part>('/api/v1/parts', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(0, 'Failed to create assembly', 'UNKNOWN_ERROR', error);
  }
}

// Update CTL Part
export async function updateCtlPart(id: string, input: CtlUpdateInput): Promise<Part> {
  const { version, ...updateData } = input;
  const payload = {
    ...updateData,
    version,
  };

  try {
    return await apiFetch<Part>(`/api/v1/parts/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(0, 'Failed to update part', 'UNKNOWN_ERROR', error);
  }
}

// Update Assembly Part
export async function updateAssemblyPart(id: string, input: AssemblyUpdateInput): Promise<Part> {
  const { version, ...updateData } = input;
  const payload = {
    ...updateData,
    version,
  };

  try {
    return await apiFetch<Part>(`/api/v1/parts/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(0, 'Failed to update assembly', 'UNKNOWN_ERROR', error);
  }
}

// Delete Part
export async function deletePart(id: string): Promise<void> {
  try {
    await apiFetch<void>(`/api/v1/parts/${id}`, {
      method: 'DELETE',
    });
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(0, 'Failed to delete part', 'UNKNOWN_ERROR', error);
  }
}

// Get single part by ID (for fetching latest version before edit)
export async function getPartById(id: string): Promise<Part> {
  try {
    return await apiFetch<Part>(`/api/v1/parts/${id}`);
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(0, 'Failed to fetch part', 'UNKNOWN_ERROR', error);
  }
} 