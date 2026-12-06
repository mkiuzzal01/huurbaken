import { useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { DataTable, DataTableColumn } from '@/components/common/DataTable';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { Pagination } from '@/components/common/Pagination';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LeadFiltersBar } from '@/components/leads/LeadFiltersBar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useDebounce } from '@/hooks/useDebounce';
import { formatDateShort, PROPERTY_TYPE_LABELS } from '@/lib/formatters';
import { deleteLead, fetchLeads } from '@/services/leads.service';
import { Lead, LeadQueryParams, LeadStatus, PropertyType } from '@/types/admin';

export function LeadsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<LeadStatus | ''>('');
  const [propertyType, setPropertyType] = useState<PropertyType | ''>('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortBy, setSortBy] = useState<LeadQueryParams['sortBy']>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [leadToDelete, setLeadToDelete] = useState<Lead | null>(null);

  const debouncedSearch = useDebounce(search, 300);

  const queryParams: LeadQueryParams = {
    search: debouncedSearch,
    status,
    propertyType,
    dateFrom,
    dateTo,
    sortBy,
    sortOrder,
    page,
    limit: 10,
  };

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['leads', queryParams],
    queryFn: () => fetchLeads(queryParams),
    placeholderData: keepPreviousData,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteLead(id),
    onSuccess: async () => {
      setLeadToDelete(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['leads'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      ]);
    },
  });

  const handleSort = (columnKey: string) => {
    const typedKey = columnKey as LeadQueryParams['sortBy'];
    if (sortBy === typedKey) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(typedKey);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearch('');
    setStatus('');
    setPropertyType('');
    setDateFrom('');
    setDateTo('');
    setPage(1);
  };

  const columns: DataTableColumn<Lead>[] = [
    {
      key: 'fullName',
      header: 'Owner',
      sortKey: 'fullName',
      render: (lead) => (
        <div>
          <Link
            to={`/leads/${lead.id}`}
            className="font-medium text-brand-navy hover:text-brand-green hover:underline"
          >
            {lead.fullName}
          </Link>
          <p className="text-xs text-brand-charcoal/70">{lead.email}</p>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (lead) => <span className="whitespace-nowrap">{lead.phone}</span>,
    },
    {
      key: 'location',
      header: 'Property Location',
      sortKey: 'city',
      render: (lead) => (
        <div>
          <p className="text-brand-charcoal">{lead.propertyAddress}</p>
          <p className="text-xs text-brand-charcoal/70">
            {lead.postalCode} {lead.city}
          </p>
        </div>
      ),
    },
    {
      key: 'propertyType',
      header: 'Property Type',
      render: (lead) => (
        <span>
          {PROPERTY_TYPE_LABELS[lead.propertyType]} ({lead.numberOfUnits})
        </span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Submitted',
      sortKey: 'createdAt',
      render: (lead) => (
        <span className="whitespace-nowrap">{formatDateShort(lead.createdAt)}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortKey: 'status',
      render: (lead) => <StatusBadge status={lead.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (lead) => (
        <div className="flex items-center justify-end gap-1">
          <Button asChild variant="ghost" size="icon" title="View lead details">
            <Link to={`/leads/${lead.id}`} aria-label={`View ${lead.fullName}`}>
              <Eye className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Delete lead"
            aria-label={`Delete ${lead.fullName}`}
            onClick={() => setLeadToDelete(lead)}
            className="text-red-700 hover:bg-red-50 hover:text-red-800"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold text-brand-navy sm:text-3xl">
          Property Leads
        </h1>
        <p className="mt-1 text-sm text-brand-charcoal/75">
          Search, filter, review, and manage incoming owner property inquiries.
        </p>
      </div>

      {isError ? (
        <ErrorMessage
          message={
            error instanceof Error ? error.message : 'Unable to load leads.'
          }
        />
      ) : null}

      <Card className="overflow-hidden">
        <LeadFiltersBar
          search={search}
          status={status}
          propertyType={propertyType}
          dateFrom={dateFrom}
          dateTo={dateTo}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          onStatusChange={(val) => {
            setStatus(val);
            setPage(1);
          }}
          onPropertyTypeChange={(val) => {
            setPropertyType(val);
            setPage(1);
          }}
          onDateFromChange={(val) => {
            setDateFrom(val);
            setPage(1);
          }}
          onDateToChange={(val) => {
            setDateTo(val);
            setPage(1);
          }}
          onReset={handleResetFilters}
        />

        <DataTable
          columns={columns}
          data={data?.items ?? []}
          rowKey={(row) => row.id}
          isLoading={isLoading}
          emptyTitle="No property leads match your criteria"
          emptyDescription="Try adjusting your search or filter selections."
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
        />

        {data ? (
          <Pagination
            page={data.meta.page}
            totalPages={data.meta.totalPages}
            totalItems={data.meta.total}
            limit={data.meta.limit}
            onPageChange={setPage}
          />
        ) : null}
      </Card>

      <ConfirmDialog
        open={Boolean(leadToDelete)}
        onOpenChange={(open) => {
          if (!open) setLeadToDelete(null);
        }}
        title="Delete Property Lead"
        description={
          leadToDelete
            ? `Are you sure you want to permanently delete the inquiry from ${leadToDelete.fullName}? All notes and activity records for this lead will also be removed.`
            : ''
        }
        confirmLabel="Delete Lead"
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          if (leadToDelete) {
            deleteMutation.mutate(leadToDelete.id);
          }
        }}
      />
    </div>
  );
}
