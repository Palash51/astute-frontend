import React from 'react';
import { useForm } from 'react-hook-form';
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
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useCreateCtlPart } from '@/features/parts/hooks';
import { zCtlCreate, type CtlCreateInput } from '@/features/parts/validation';

interface CreateCtlModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateCtlModal({ open, onOpenChange }: CreateCtlModalProps) {
  const createMutation = useCreateCtlPart();

  const form = useForm<CtlCreateInput>({
    resolver: zodResolver(zCtlCreate),
    defaultValues: {
      part_no: '',
      description: '',
      section: '',
      thickness: undefined,
      cut_length_mm: undefined,
      part_weight: undefined,
    },
  });

  const onSubmit = async (data: CtlCreateInput) => {
    // Convert empty string to null for optional part_weight
    const submitData = {
      ...data,
      part_weight: data.part_weight === undefined ? null : data.part_weight,
    };

    try {
      await createMutation.mutateAsync(submitData);
      form.reset();
      onOpenChange(false);
    } catch (error) {
      // Error handling is done in the mutation hook
      console.error('Create part error:', error);
    }
  };

  const handleCancel = () => {
    form.reset();
    onOpenChange(false);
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        className="sm:max-w-md"
        onPointerDownOutside={(e) => e.preventDefault()} // Prevent closing on outside click during form submission
      >
        <DialogHeader>
          <DialogTitle>Create CTL Part</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="part_no"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Part Number *</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="e.g. P1001"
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
                      placeholder="e.g. Steel Section A"
                      disabled={createMutation.isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="section"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Section *</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="e.g. H-100"
                      disabled={createMutation.isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="thickness"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Thickness *</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="number"
                        step="0.1"
                        min="0"
                        max="999.9"
                        placeholder="10.0"
                        disabled={createMutation.isPending}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === '') {
                            field.onChange(undefined);
                          } else {
                            const numValue = parseFloat(value);
                            // Round to 1 decimal place
                            const rounded = Math.round(numValue * 10) / 10;
                            field.onChange(rounded);
                          }
                        }}
                        value={field.value === undefined || field.value === null ? '' : String(field.value)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="cut_length_mm"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cut Length (mm) *</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="number"
                        min="0"
                        max="999999"
                        placeholder="600"
                        disabled={createMutation.isPending}
                        onChange={(e) => {
                          const value = e.target.value;
                          field.onChange(value === '' ? undefined : parseInt(value, 10));
                        }}
                        value={field.value === undefined || field.value === null ? '' : String(field.value)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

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

            <div className="flex gap-2 pt-4">
              <Button
                type="submit"
                disabled={createMutation.isPending}
                className="flex-1"
              >
                {createMutation.isPending ? 'Creating...' : 'Create Part'}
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