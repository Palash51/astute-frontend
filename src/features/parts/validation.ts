import { z } from 'zod';

// BOM Item validation schema
export const zBomItem = z.object({
  child_part_no: z.string().min(1, 'Child part is required'),
  quantity: z.coerce.number({
    required_error: 'Quantity is required',
    invalid_type_error: 'Quantity must be a number',
  })
    .int('Quantity must be a whole number')
    .min(1, 'Quantity must be at least 1')
    .max(999999, 'Quantity must be 999999 or less'),
});

// Assembly Create validation schema
export const zAssemblyCreate = z.object({
  part_no: z.string()
    .min(1, 'Part number is required')
    .max(50, 'Part number must be 50 characters or less')
    .regex(/^[A-Z0-9-_]+$/, 'Part number must contain only uppercase letters, numbers, hyphens, and underscores'),
  description: z.string()
    .min(1, 'Description is required')
    .max(255, 'Description must be 255 characters or less'),
  part_weight: z.coerce.number({
    invalid_type_error: 'Part weight must be a number',
  })
    .min(0, 'Part weight must be 0 or greater')
    .max(99999.999, 'Part weight must be 99999.999 or less')
    .multipleOf(0.001, 'Part weight can have at most 3 decimal places')
    .optional()
    .nullable(),
  bom_items: z.array(zBomItem)
    .min(1, 'Assembly must have at least one child part')
    .max(100, 'Assembly cannot have more than 100 child parts'),
});

// Assembly Update validation schema (includes version field)
export const zAssemblyUpdate = z.object({
  part_no: z.string()
    .min(1, 'Part number is required')
    .max(50, 'Part number must be 50 characters or less')
    .regex(/^[A-Z0-9-_]+$/, 'Part number must contain only uppercase letters, numbers, hyphens, and underscores'),
  description: z.string()
    .min(1, 'Description is required')
    .max(255, 'Description must be 255 characters or less'),
  part_weight: z.coerce.number({
    invalid_type_error: 'Part weight must be a number',
  })
    .min(0, 'Part weight must be 0 or greater')
    .max(99999.999, 'Part weight must be 99999.999 or less')
    .multipleOf(0.001, 'Part weight can have at most 3 decimal places')
    .optional()
    .nullable(),
  bom_items: z.array(zBomItem)
    .min(1, 'Assembly must have at least one child part')
    .max(100, 'Assembly cannot have more than 100 child parts'),
  version: z.coerce.number({
    required_error: 'Version is required',
    invalid_type_error: 'Version must be a number',
  })
    .int('Version must be a whole number')
    .min(0, 'Version must be 0 or greater'),
});

// CTL Create validation schema
export const zCtlCreate = z.object({
  part_no: z.string()
    .min(1, 'Part number is required')
    .max(50, 'Part number must be 50 characters or less')
    .regex(/^[A-Z0-9-_]+$/, 'Part number must contain only uppercase letters, numbers, hyphens, and underscores'),
  description: z.string()
    .min(1, 'Description is required')
    .max(255, 'Description must be 255 characters or less'),
  section: z.string()
    .min(1, 'Section is required')
    .max(50, 'Section must be 50 characters or less'),
  thickness: z.coerce.number({
    required_error: 'Thickness is required',
    invalid_type_error: 'Thickness must be a number',
  })
    .positive('Thickness must be greater than 0')
    .max(999.9, 'Thickness must be 999.9 or less')
    .multipleOf(0.1, 'Thickness can have at most 1 decimal place'),
  cut_length_mm: z.coerce.number({
    required_error: 'Cut length is required',
    invalid_type_error: 'Cut length must be a number',
  })
    .int('Cut length must be a whole number')
    .min(0, 'Cut length must be 0 or greater')
    .max(999999, 'Cut length must be 999999 or less'),
  part_weight: z.coerce.number({
    invalid_type_error: 'Part weight must be a number',
  })
    .min(0, 'Part weight must be 0 or greater')
    .max(99999.999, 'Part weight must be 99999.999 or less')
    .multipleOf(0.001, 'Part weight can have at most 3 decimal places')
    .optional()
    .nullable(),
});

// CTL Update validation schema (includes version field)
export const zCtlUpdate = z.object({
  part_no: z.string()
    .min(1, 'Part number is required')
    .max(50, 'Part number must be 50 characters or less')
    .regex(/^[A-Z0-9-_]+$/, 'Part number must contain only uppercase letters, numbers, hyphens, and underscores'),
  description: z.string()
    .min(1, 'Description is required')
    .max(255, 'Description must be 255 characters or less'),
  section: z.string()
    .min(1, 'Section is required')
    .max(50, 'Section must be 50 characters or less'),
  thickness: z.coerce.number({
    required_error: 'Thickness is required',
    invalid_type_error: 'Thickness must be a number',
  })
    .positive('Thickness must be greater than 0')
    .max(999.9, 'Thickness must be 999.9 or less')
    .multipleOf(0.1, 'Thickness can have at most 1 decimal place'),
  cut_length_mm: z.coerce.number({
    required_error: 'Cut length is required',
    invalid_type_error: 'Cut length must be a number',
  })
    .int('Cut length must be a whole number')
    .min(0, 'Cut length must be 0 or greater')
    .max(999999, 'Cut length must be 999999 or less'),
  part_weight: z.coerce.number({
    invalid_type_error: 'Part weight must be a number',
  })
    .min(0, 'Part weight must be 0 or greater')
    .max(99999.999, 'Part weight must be 99999.999 or less')
    .multipleOf(0.001, 'Part weight can have at most 3 decimal places')
    .optional()
    .nullable(),
  version: z.coerce.number({
    required_error: 'Version is required',
    invalid_type_error: 'Version must be a number',
  })
    .int('Version must be a whole number')
    .min(0, 'Version must be 0 or greater'),
});

// Export inferred types
export type BomItemInput = z.infer<typeof zBomItem>;
export type AssemblyCreateInput = z.infer<typeof zAssemblyCreate>;
export type AssemblyUpdateInput = z.infer<typeof zAssemblyUpdate>;
export type CtlCreateInput = z.infer<typeof zCtlCreate>;
export type CtlUpdateInput = z.infer<typeof zCtlUpdate>; 