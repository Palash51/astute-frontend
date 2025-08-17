import React from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, Search, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { useCreateAssemblyPart } from '@/features/parts/hooks';
import { zAssemblyCreate, type AssemblyCreateInput } from '@/features/parts/validation';
import type { Part, Paginated } from '@/features/parts/types';
import { apiFetch, ApiError } from '@/api/fetcher';

interface CreateAssemblyModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface PartSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  excludePartNos: string[];
  disabled?: boolean;
  placeholder?: string;
}

function PartSelect({ value, onValueChange, excludePartNos, disabled, placeholder }: PartSelectProps) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = React.useState('');
  const [currentPage, setCurrentPage] = React.useState(1);
  const [isOpen, setIsOpen] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [parts, setParts] = React.useState<Part[]>([]);
  const [totalCount, setTotalCount] = React.useState(0);
  const [error, setError] = React.useState<string | null>(null);
  const [selectedPartData, setSelectedPartData] = React.useState<Part | null>(null);
  const isLoadingRef = React.useRef(false);
  const debounceTimeoutRef = React.useRef<NodeJS.Timeout>();
  const itemsPerPage = 10;

  // Debounce search term
  React.useEffect(() => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    debounceTimeoutRef.current = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300); // 300ms debounce

    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, [searchTerm]);

  // Fetch parts from API
  const fetchParts = React.useCallback(async (search: string, page: number) => {
    // Prevent multiple concurrent calls
    if (isLoadingRef.current) return;
    
    isLoadingRef.current = true;
    setIsLoading(true);
    setError(null);
    
    try {
      // Fetch all parts in a single API call
      const response = await apiFetch<Paginated<Part>>('/api/v1/parts?' + new URLSearchParams({
        ...(search ? { search } : {}),
        page: String(page),
        page_size: '10',
        sort_by: 'part_no',
        order: 'asc',
      }).toString());

      // Filter out excluded parts
      const filteredParts = (response?.items || [])
        .filter(part => !excludePartNos.includes(part.part_no))
        .sort((a, b) => a.part_no.localeCompare(b.part_no));
      
      setParts(filteredParts);
      setTotalCount(response?.total || 0);

      // If we have a selected value and we found it in this response, store it
      if (value && response?.items) {
        const foundSelectedPart = response.items.find(part => part.part_no === value);
        if (foundSelectedPart) {
          setSelectedPartData(foundSelectedPart);
        }
      }
    } catch (err) {
      console.error('Failed to fetch parts:', err);
      setError(err instanceof ApiError ? err.getUserMessage() : 'Failed to load parts');
      setParts([]);
      setTotalCount(0);
    } finally {
      setIsLoading(false);
      isLoadingRef.current = false;
    }
  }, [excludePartNos, value]);

  // Handle part selection
  const handleValueChange = React.useCallback((selectedValue: string) => {
    // Find the selected part in current parts array and store it
    const selectedPart = parts.find(part => part.part_no === selectedValue);
    if (selectedPart) {
      setSelectedPartData(selectedPart);
    }
    onValueChange(selectedValue);
    setIsOpen(false);
  }, [parts, onValueChange]);

  // Load parts when dropdown opens or debounced search/page changes
  React.useEffect(() => {
    if (isOpen) {
      fetchParts(debouncedSearchTerm, currentPage);
    }
  }, [isOpen, debouncedSearchTerm, currentPage, fetchParts]);

  // Reset pagination when search changes
  React.useEffect(() => {
    if (debouncedSearchTerm !== '') {
      setCurrentPage(1);
    }
  }, [debouncedSearchTerm]);

  // Reset state when dropdown closes
  React.useEffect(() => {
    if (!isOpen) {
      setSearchTerm('');
      setDebouncedSearchTerm('');
      setCurrentPage(1);
      setParts([]);
      setTotalCount(0);
      setError(null);
    }
  }, [isOpen]);

  // Clear selected part data when value changes to empty
  React.useEffect(() => {
    if (!value) {
      setSelectedPartData(null);
    }
  }, [value]);

  const totalPages = Math.ceil(totalCount / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;

  const handlePreviousPage = () => {
    setCurrentPage(prev => Math.max(1, prev - 1));
  };

  const handleNextPage = () => {
    setCurrentPage(prev => Math.min(totalPages, prev + 1));
  };

  // Check if we're currently searching (search term doesn't match debounced term)
  const isSearching = searchTerm !== debouncedSearchTerm;

  return (
    <Select 
      value={value} 
      onValueChange={handleValueChange} 
      disabled={disabled}
      open={isOpen}
      onOpenChange={setIsOpen}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder={placeholder || "Select a part..."}>
          {selectedPartData ? (
            <div className="flex items-center justify-between w-full">
              <span className="font-medium">{selectedPartData.part_no}</span>
              <span className="text-xs bg-muted px-1.5 py-0.5 rounded shrink-0">
                {selectedPartData.part_type}
              </span>
            </div>
          ) : value ? (
            <span className="font-medium">{value}</span>
          ) : (
            <span className="text-muted-foreground">{placeholder || "Select a part..."}</span>
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent 
        className="min-w-[400px] max-w-[500px] max-h-[400px] bg-white border shadow-lg"
        position="popper"
        side="bottom"
        align="start"
        sideOffset={8}
        avoidCollisions={true}
      >
        {/* Search Input */}
        <div className="flex items-center gap-2 p-3 border-b bg-background sticky top-0 z-50">
          <Search className="h-4 w-4 text-muted-foreground shrink-0" />
          <Input
            placeholder="Search parts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-8 border-0 focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent"
            autoFocus
          />
          {isSearching && (
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground shrink-0" />
          )}
        </div>

        {/* Parts List */}
        {!isLoading && !error && !isSearching && (
          <div className="h-[240px] overflow-y-auto">
            {parts.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground text-sm">
                {totalCount === 0 ? (
                  debouncedSearchTerm ? `No parts found for "${debouncedSearchTerm}"` : 'No parts available'
                ) : (
                  'No more parts to display'
                )}
              </div>
            ) : (
              parts.map((part) => (
                <SelectItem 
                  key={part.part_no} 
                  value={part.part_no}
                  className="flex items-center gap-2 p-3 cursor-pointer"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-medium">{part.part_no}</span>
                    <span className="text-xs bg-muted px-1.5 py-0.5 rounded shrink-0">
                      {part.part_type}
                    </span>
                  </div>
                </SelectItem>
              ))
            )}
          </div>
        )}

        {/* Loading State - Fixed Height */}
        {(isLoading || isSearching) && (
          <div className="h-[240px] flex items-center justify-center text-muted-foreground text-sm">
            <div className="text-center">
              <Loader2 className="h-4 w-4 animate-spin mx-auto mb-2" />
              {isSearching ? 'Searching...' : 'Loading parts...'}
            </div>
          </div>
        )}

        {/* Error State - Fixed Height */}
        {error && !isLoading && !isSearching && (
          <div className="h-[240px] flex items-center justify-center text-destructive text-sm">
            <div className="text-center">
              {error}
              <Button
                variant="ghost"
                size="sm"
                className="mt-2 h-6 text-xs block mx-auto"
                onClick={() => fetchParts(debouncedSearchTerm, currentPage)}
              >
                Retry
              </Button>
            </div>
          </div>
        )}

        {/* Pagination Controls */}
        {!isLoading && !error && !isSearching && totalPages > 1 && (
          <div className="flex items-center justify-between p-3 border-t bg-background sticky bottom-0 z-50">
            <span className="text-xs text-muted-foreground shrink-0">
              Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, totalCount)} of {totalCount}
            </span>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={handlePreviousPage}
                disabled={currentPage === 1 || isLoading}
                className="h-6 w-6 p-0"
              >
                <ChevronUp className="h-3 w-3" />
              </Button>
              <span className="text-xs mx-2 shrink-0">
                {currentPage} / {totalPages}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleNextPage}
                disabled={currentPage === totalPages || isLoading}
                className="h-6 w-6 p-0"
              >
                <ChevronDown className="h-3 w-3" />
              </Button>
            </div>
          </div>
        )}
      </SelectContent>
    </Select>
  );
}

export function CreateAssemblyModal({ open, onOpenChange }: CreateAssemblyModalProps) {
  const createMutation = useCreateAssemblyPart();

  const form = useForm<AssemblyCreateInput>({
    resolver: zodResolver(zAssemblyCreate),
    defaultValues: {
      part_no: '',
      description: '',
      part_weight: undefined,
      bom_items: [{ child_part_no: '', quantity: 1 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'bom_items',
  });

  const onSubmit = async (data: AssemblyCreateInput) => {
    // Filter out empty BOM items
    const validBomItems = data.bom_items.filter(item => item.child_part_no.trim() !== '');
    
    if (validBomItems.length === 0) {
      form.setError('bom_items', { 
        type: 'manual', 
        message: 'Assembly must have at least one child part' 
      });
      return;
    }

    const submitData = {
      ...data,
      part_weight: data.part_weight === undefined ? null : data.part_weight,
      bom_items: validBomItems,
    };

    try {
      await createMutation.mutateAsync(submitData);
      form.reset();
      onOpenChange(false);
    } catch (error) {
      console.error('Create assembly error:', error);
    }
  };

  const handleCancel = () => {
    form.reset();
    onOpenChange(false);
  };

  const addBomItem = () => {
    append({ child_part_no: '', quantity: 1 });
  };

  const removeBomItem = (index: number) => {
    if (fields.length > 1) {
      remove(index);
    }
  };

  // Handle escape key
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open) {
        handleCancel();
      }
    };

    if (open) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [open]);

  // Get selected part numbers to exclude from other dropdowns
  const getExcludePartNosForIndex = (currentIndex: number) => {
    return form.getValues().bom_items
      .map((item, index) => index !== currentIndex ? item.child_part_no : null)
      .filter(Boolean) as string[];
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        className="sm:max-w-2xl max-h-[90vh] overflow-y-auto"
        onPointerDownOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>Create Assembly Part</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Basic Assembly Info */}
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="part_no"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Part Number *</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="e.g. A2001"
                        disabled={createMutation.isPending}
                        className="uppercase"
                        onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description *</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="e.g. Frame Assembly"
                        disabled={createMutation.isPending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="part_weight"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Part Weight (optional)</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="number"
                        step="0.001"
                        min="0"
                        max="99999.999"
                        placeholder="15.500"
                        disabled={createMutation.isPending}
                        onChange={(e) => {
                          const value = e.target.value;
                          field.onChange(value === '' ? null : parseFloat(value));
                        }}
                        value={field.value === undefined || field.value === null ? '' : String(field.value)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* BOM Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Bill of Materials</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addBomItem}
                  disabled={createMutation.isPending}
                  className="flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Add Child Part
                </Button>
              </div>

              <div className="space-y-3">
                {fields.map((field, index) => {
                  const excludePartNos = getExcludePartNosForIndex(index);
                  
                  return (
                    <div key={field.id} className="flex gap-3 items-start p-4 border rounded-lg">
                      <div className="flex-1 grid grid-cols-2 gap-3">
                        <FormField
                          control={form.control}
                          name={`bom_items.${index}.child_part_no`}
                          render={({ field: childField }) => (
                            <FormItem>
                              <FormLabel>Child Part {index + 1}</FormLabel>
                              <FormControl>
                                <PartSelect
                                  value={childField.value}
                                  onValueChange={childField.onChange}
                                  excludePartNos={excludePartNos}
                                  disabled={createMutation.isPending}
                                  placeholder="Select a part..."
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name={`bom_items.${index}.quantity`}
                          render={({ field: qtyField }) => (
                            <FormItem>
                              <FormLabel>Quantity</FormLabel>
                              <FormControl>
                                <Input
                                  {...qtyField}
                                  type="number"
                                  min="1"
                                  max="999999"
                                  placeholder="1"
                                  disabled={createMutation.isPending}
                                  onChange={(e) => {
                                    const value = e.target.value;
                                    qtyField.onChange(value === '' ? 1 : parseInt(value, 10));
                                  }}
                                  value={qtyField.value === undefined ? '' : String(qtyField.value)}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {fields.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeBomItem(index)}
                          disabled={createMutation.isPending}
                          className="h-10 w-10 p-0 text-destructive hover:text-destructive"
                          title="Remove child part"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>

              {form.formState.errors.bom_items?.root && (
                <div className="text-sm text-destructive">
                  {form.formState.errors.bom_items.root.message}
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                type="submit"
                disabled={createMutation.isPending}
                className="flex-1"
              >
                {createMutation.isPending ? 'Creating...' : 'Create Assembly'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={createMutation.isPending}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
} 