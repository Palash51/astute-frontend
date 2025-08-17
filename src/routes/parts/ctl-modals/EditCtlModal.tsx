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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useUpdateCtlPart, usePartById } from '@/features/parts/hooks';
import { zCtlUpdate, type CtlUpdateInput } from '@/features/parts/validation';
import type { Part } from '@/features/parts/types';
import { ApiError } from '@/api/fetcher';

interface EditCtlModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  part: Part | null;
}

export function EditCtlModal({ open, onOpenChange, part }: EditCtlModalProps) {
  const [showStaleDialog, setShowStaleDialog] = React.useState(false);
  const [latestPart, setLatestPart] = React.useState<Part | null>(null);
  
  const updateMutation = useUpdateCtlPart();
  
  // Fetch the latest version when modal opens
  const { data: freshPart, refetch: refetchPart } = usePartById(
    part?.id || '', 
    open && !!part?.id
  );

  const form = useForm<CtlUpdateInput>({
    resolver: zodResolver(zCtlUpdate),
    defaultValues: {
      part_no: '',
      description: '',
      section: '',
      thickness: undefined,
      cut_length_mm: undefined,
      part_weight: undefined,
      version: 0,
    },
  });

  // Reset form when part data changes
  React.useEffect(() => {
    if (open && (freshPart || part)) {
      const currentPart = freshPart || part;
      if (currentPart) {
        form.reset({
          part_no: currentPart.part_no,
          description: currentPart.description,
          section: currentPart.section || '',
          thickness: currentPart.thickness || undefined,
          cut_length_mm: currentPart.cut_length_mm || undefined,
          part_weight: currentPart.part_weight || undefined,
          version: currentPart.version || 0,
        });
      }
    }
  }, [open, freshPart, part, form]);

  const onSubmit = async (data: CtlUpdateInput) => {
    if (!part) return;

    // Convert empty string to null for optional part_weight
    const submitData = {
      ...data,
      part_weight: data.part_weight === undefined ? null : data.part_weight,
    };

    try {
      await updateMutation.mutateAsync({
        id: part.id,
        input: submitData,
      });
      onOpenChange(false);
    } catch (error) {
      if (error instanceof ApiError && error.status === 412) {
        // Handle stale version error
        try {
          const { data: updatedPart } = await refetchPart();
          if (updatedPart) {
            setLatestPart(updatedPart);
            setShowStaleDialog(true);
          }
        } catch (refetchError) {
          console.error('Failed to fetch latest part version:', refetchError);
        }
      }
      // Other errors are handled in the mutation hook
    }
  };

  const handleReloadLatest = () => {
    if (latestPart) {
      form.reset({
        part_no: latestPart.part_no,
        description: latestPart.description,
        section: latestPart.section || '',
        thickness: latestPart.thickness || undefined,
        cut_length_mm: latestPart.cut_length_mm || undefined,
        part_weight: latestPart.part_weight || undefined,
        version: latestPart.version || 0,
      });
    }
    setShowStaleDialog(false);
    setLatestPart(null);
  };

  const handleCancel = () => {
    form.reset();
    setShowStaleDialog(false);
    setLatestPart(null);
    onOpenChange(false);
  };

  // Handle escape key
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open && !showStaleDialog) {
        handleCancel();
      }
    };

    if (open) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [open, showStaleDialog]);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent 
          className="sm:max-w-md"
          onPointerDownOutside={(e) => e.preventDefault()}
        >
          <DialogHeader>
            <DialogTitle>Edit CTL Part</DialogTitle>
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
                        disabled={true} // Make part_no read-only in edit mode
                        className="bg-gray-50"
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
                        disabled={updateMutation.isPending}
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
                        disabled={updateMutation.isPending}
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
                          disabled={updateMutation.isPending}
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
                          disabled={updateMutation.isPending}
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
                        disabled={updateMutation.isPending}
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

              {/* Hidden version field */}
              <FormField
                control={form.control}
                name="version"
                render={({ field }) => (
                  <input type="hidden" {...field} />
                )}
              />

              <div className="flex gap-2 pt-4">
                <Button
                  type="submit"
                  disabled={updateMutation.isPending}
                  className="flex-1"
                >
                  {updateMutation.isPending ? 'Updating...' : 'Update Part'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancel}
                  disabled={updateMutation.isPending}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Stale version dialog */}
      <AlertDialog open={showStaleDialog} onOpenChange={setShowStaleDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Part Was Updated</AlertDialogTitle>
            <AlertDialogDescription>
              This part was updated by someone else while you were editing. 
              Click "Reload Latest" to load the current version and continue editing.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={handleReloadLatest}>
              Reload Latest
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
} 