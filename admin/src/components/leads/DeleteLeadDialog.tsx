import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getErrorMessage, invalidateLeadQueries } from '@/lib/errors';
import { deleteLead } from '@/services/leads.service';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';

interface DeleteLeadDialogProps {
  lead: { id: string; fullName: string } | null;
  onClose: () => void;
  onDeleted?: () => void;
}

/** Handles lead deletion confirmation, cache invalidation, and surfaceable error state. */
export function DeleteLeadDialog({ lead, onClose, onDeleted }: DeleteLeadDialogProps) {
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState('');

  const mutation = useMutation({
    mutationFn: (id: string) => deleteLead(id),
    onSuccess: async () => {
      setErrorMessage('');
      onClose();
      await invalidateLeadQueries(queryClient);
      onDeleted?.();
    },
    onError: (err) => {
      setErrorMessage(getErrorMessage(err, 'Unable to delete lead.'));
    },
  });

  return (
    <ConfirmDialog
      open={Boolean(lead)}
      onOpenChange={(open) => {
        if (!open) {
          setErrorMessage('');
          onClose();
        }
      }}
      title="Delete Property Lead"
      description={
        errorMessage ||
        (lead
          ? `Are you sure you want to permanently delete the inquiry from ${lead.fullName}? All notes and activity records for this lead will also be removed.`
          : '')
      }
      confirmLabel="Delete Lead"
      isLoading={mutation.isPending}
      onConfirm={() => {
        if (lead) {
          mutation.mutate(lead.id);
        }
      }}
    />
  );
}
