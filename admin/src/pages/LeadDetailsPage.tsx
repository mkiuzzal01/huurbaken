import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Mail, Pencil, Phone, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LeadEditModal } from '@/components/leads/LeadEditModal';
import { LeadNotesPanel } from '@/components/leads/LeadNotesPanel';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import {
  formatCurrencyEur,
  formatDateTime,
  LEAD_STATUS_LABELS,
  OCCUPANCY_STATUS_LABELS,
  PROPERTY_TYPE_LABELS,
} from '@/lib/formatters';
import {
  deleteLead,
  fetchLeadDetail,
  updateLeadStatus,
} from '@/services/leads.service';
import { LeadStatus } from '@/types/admin';

export function LeadDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const { data: lead, isLoading, isError, error } = useQuery({
    queryKey: ['lead', id],
    queryFn: () => fetchLeadDetail(id!),
    enabled: Boolean(id),
  });

  const statusMutation = useMutation({
    mutationFn: (nextStatus: LeadStatus) => updateLeadStatus(id!, nextStatus),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['lead', id] }),
        queryClient.invalidateQueries({ queryKey: ['leads'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      ]);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteLead(id!),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['leads'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      ]);
      navigate('/leads', { replace: true });
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <LoadingSpinner label="Loading lead details..." />
      </div>
    );
  }

  if (isError || !lead) {
    return (
      <div className="space-y-4">
        <ErrorMessage
          message={
            error instanceof Error ? error.message : 'Could not load lead details.'
          }
        />
        <Button asChild variant="outline">
          <Link to="/leads">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to leads
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <Link
            to="/leads"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-green hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to all leads
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-heading text-2xl font-semibold text-brand-navy sm:text-3xl">
              {lead.fullName}
            </h1>
            <StatusBadge status={lead.status} />
          </div>
          <p className="text-xs text-brand-charcoal/70">
            Submitted on {formatDateTime(lead.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <a href={`mailto:${lead.email}`}>
              <Mail className="h-4 w-4" aria-hidden="true" />
              Email Owner
            </a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href={`tel:${lead.phone}`}>
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call Owner
            </a>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setEditOpen(true)}
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Edit
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Delete
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Owner & Property Information</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium uppercase text-brand-charcoal/65">
                  Email
                </p>
                <p className="mt-1 text-sm font-medium text-brand-navy">
                  {lead.email}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase text-brand-charcoal/65">
                  Phone
                </p>
                <p className="mt-1 text-sm font-medium text-brand-navy">
                  {lead.phone}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase text-brand-charcoal/65">
                  Property Address
                </p>
                <p className="mt-1 text-sm text-brand-charcoal">
                  {lead.propertyAddress}, {lead.postalCode} {lead.city}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase text-brand-charcoal/65">
                  Property Type
                </p>
                <p className="mt-1 text-sm text-brand-charcoal">
                  {PROPERTY_TYPE_LABELS[lead.propertyType]}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase text-brand-charcoal/65">
                  Number of Units
                </p>
                <p className="mt-1 text-sm text-brand-charcoal">
                  {lead.numberOfUnits}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase text-brand-charcoal/65">
                  Occupancy Status
                </p>
                <p className="mt-1 text-sm text-brand-charcoal">
                  {OCCUPANCY_STATUS_LABELS[lead.occupancyStatus]}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase text-brand-charcoal/65">
                  Estimated Value
                </p>
                <p className="mt-1 text-sm font-semibold text-brand-navy">
                  {formatCurrencyEur(lead.estimatedValue)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase text-brand-charcoal/65">
                  Privacy Consent
                </p>
                <p className="mt-1 text-sm text-brand-charcoal">
                  {lead.privacyConsent ? 'Accepted' : 'Not accepted'}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs font-medium uppercase text-brand-charcoal/65">
                  Owner Message
                </p>
                <p className="mt-1 whitespace-pre-wrap rounded-md border border-brand-border bg-brand-ivory/40 p-3.5 text-sm text-brand-charcoal">
                  {lead.message || 'No additional message provided.'}
                </p>
              </div>
            </CardContent>
          </Card>

          <LeadNotesPanel leadId={lead.id} notes={lead.notes} />
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Pipeline Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Select
                aria-label="Lead pipeline status"
                value={lead.status}
                disabled={statusMutation.isPending}
                onChange={(e) => statusMutation.mutate(e.target.value as LeadStatus)}
              >
                {(Object.keys(LEAD_STATUS_LABELS) as LeadStatus[]).map((key) => (
                  <option key={key} value={key}>
                    {LEAD_STATUS_LABELS[key]}
                  </option>
                ))}
              </Select>
              {statusMutation.isPending ? (
                <LoadingSpinner label="Updating status..." />
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Activity History</CardTitle>
            </CardHeader>
            <CardContent>
              {lead.activities.length === 0 ? (
                <p className="text-sm text-brand-charcoal/70">No activity recorded.</p>
              ) : (
                <ul className="space-y-3">
                  {lead.activities.map((act) => (
                    <li
                      key={act.id}
                      className="border-l-2 border-brand-gold pl-3 text-sm"
                    >
                      <p className="font-medium text-brand-navy">{act.summary}</p>
                      <p className="text-xs text-brand-charcoal/65">
                        {act.admin ? `${act.admin.name} · ` : ''}
                        {formatDateTime(act.createdAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <LeadEditModal lead={lead} open={editOpen} onOpenChange={setEditOpen} />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Property Lead"
        description={`Are you sure you want to delete ${lead.fullName}'s inquiry? This action cannot be undone.`}
        confirmLabel="Delete Lead"
        isLoading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
      />
    </div>
  );
}
