import React from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useDeletePart } from '@/features/parts/hooks';
import type { Part } from '@/features/parts/types';

interface ConfirmDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  part: Part | null;
}

export function ConfirmDeleteDialog({ open, onOpenChange, part }: ConfirmDeleteDialogProps) {
  const deleteMutation = useDeletePart();

  const handleConfirm = async () => {
    if (!part) return;

    try {
      await deleteMutation.mutateAsync(part.id);
      onOpenChange(false);
    } catch (error) {
      // Error handling is done in the mutation hook
      console.error('Delete part error:', error);
    }
  };

  const handleCancel = () => {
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
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete CTL Part</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete part{' '}
            <span className="font-semibold text-foreground">
              {part?.part_no}
            </span>
            {part?.description && (
              <>
                {' '}
                (<span className="italic">{part.description}</span>)
              </>
            )}
            ?
            <br />
            <br />
            This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel 
            onClick={handleCancel}
            disabled={deleteMutation.isPending}
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            disabled={deleteMutation.isPending}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {deleteMutation.isPending ? 'Deleting...' : 'Delete Part'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
} 