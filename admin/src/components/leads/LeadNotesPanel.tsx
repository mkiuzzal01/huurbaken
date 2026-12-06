import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { formatDateTime } from '@/lib/formatters';
import { ApiError } from '@/services/api-client';
import { addLeadNote } from '@/services/leads.service';
import { LeadNote } from '@/types/admin';

interface LeadNotesPanelProps {
  leadId: string;
  notes: LeadNote[];
}

export function LeadNotesPanel({ leadId, notes }: LeadNotesPanelProps) {
  const [content, setContent] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (noteText: string) => addLeadNote(leadId, noteText),
    onSuccess: async () => {
      setContent('');
      setErrorMessage('');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['lead', leadId] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      ]);
    },
    onError: (err) => {
      setErrorMessage(
        err instanceof ApiError ? err.message : 'Unable to save note.',
      );
    },
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) {
      setErrorMessage('Please enter a note before submitting.');
      return;
    }
    mutation.mutate(trimmed);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Internal Notes</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <form onSubmit={handleSubmit} className="space-y-3">
          {errorMessage ? <ErrorMessage message={errorMessage} /> : null}
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Add an internal evaluation note, call summary, or follow-up reminder..."
            aria-label="Internal note"
          />
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? <LoadingSpinner label="Adding note..." /> : 'Add Note'}
          </Button>
        </form>

        <div className="space-y-3 border-t border-brand-border pt-4">
          {notes.length === 0 ? (
            <p className="text-sm text-brand-charcoal/70">No internal notes yet.</p>
          ) : (
            notes.map((note) => (
              <article
                key={note.id}
                className="rounded-md border border-brand-border bg-brand-ivory/45 p-4"
              >
                <p className="whitespace-pre-wrap text-sm text-brand-charcoal">
                  {note.content}
                </p>
                <p className="mt-2 text-xs text-brand-charcoal/65">
                  {note.admin.name} · {formatDateTime(note.createdAt)}
                </p>
              </article>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
