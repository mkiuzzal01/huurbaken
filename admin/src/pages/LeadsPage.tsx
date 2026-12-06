import { useEffect, useMemo, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Eye, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DataTable, DataTableColumn } from '@/components/common/DataTable';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { PageHeader } from '@/components/common/PageHeader';
import { Pagination } from '@/components/common/Pagination';
import { StatusBadge } from '@/components/common/StatusBadge';
import { DeleteLeadDialog } from '@/components/leads/DeleteLeadDialog';
import { LeadFiltersBar } from '@/components/leads/LeadFiltersBar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useDebounce } from '@/hooks/useDebounce';
import { getErrorMessage } from '@/lib/errors';
import { formatDateShort, PROPERTY_TYPE_LABELS } from '@/lib/formatters';
import { fetchLeads } from '@/services/leads.service';
import { Lead, LeadQueryParams, LeadStatus, PropertyType } from '@/types/admin';

const getRowId = (row: Lead) => row.id;

export function LeadsPage() {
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

  useEffect(() => {
    if (data && data.meta.totalPages > 0 && page > data.meta.totalPages) {
      setPage(data.meta.totalPages);
    }
  }, [data, page]);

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

  const columns: DataTableColumn<Lead>[] = useMemo(
    () => [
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
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Property Leads"
        description="Search, filter, review, and manage incoming owner property inquiries."
      />

      {isError ? (
        <ErrorMessage message={getErrorMessage(error, 'Unable to load leads.')} />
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

        {!isError || (data && data.items.length > 0) ? (
          <DataTable
            columns={columns}
            data={data?.items ?? []}
            rowKey={getRowId}
            isLoading={isLoading}
            emptyTitle="No property leads match your criteria"
            emptyDescription="Try adjusting your search or filter selections."
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSort={handleSort}
          />
        ) : null}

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

      <DeleteLeadDialog
        lead={leadToDelete}
        onClose={() => setLeadToDelete(null)}
      />
    </div>
  );
}
