import { RotateCcw } from 'lucide-react';
import { SearchInput } from '@/components/common/SearchInput';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import {
  getLabelOptions,
  LEAD_STATUS_LABELS,
  PROPERTY_TYPE_LABELS,
} from '@/lib/formatters';
import { LeadStatus, PropertyType } from '@/types/admin';

interface LeadFiltersBarProps {
  search: string;
  status: LeadStatus | '';
  propertyType: PropertyType | '';
  dateFrom: string;
  dateTo: string;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: LeadStatus | '') => void;
  onPropertyTypeChange: (value: PropertyType | '') => void;
  onDateFromChange: (value: string) => void;
  onDateToChange: (value: string) => void;
  onReset: () => void;
}

export function LeadFiltersBar({
  search,
  status,
  propertyType,
  dateFrom,
  dateTo,
  onSearchChange,
  onStatusChange,
  onPropertyTypeChange,
  onDateFromChange,
  onDateToChange,
  onReset,
}: LeadFiltersBarProps) {
  const hasFilters = Boolean(search || status || propertyType || dateFrom || dateTo);

  return (
    <div className="grid gap-3 border-b border-brand-border bg-white p-4 sm:grid-cols-2 lg:grid-cols-6">
      <div className="sm:col-span-2">
        <SearchInput
          value={search}
          onChange={onSearchChange}
          placeholder="Search owner, email, phone, city, address..."
        />
      </div>

      <Select
        aria-label="Filter by lead status"
        value={status}
        onChange={(e) => onStatusChange(e.target.value as LeadStatus | '')}
      >
        <option value="">All statuses</option>
        {getLabelOptions(LEAD_STATUS_LABELS).map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>

      <Select
        aria-label="Filter by property type"
        value={propertyType}
        onChange={(e) => onPropertyTypeChange(e.target.value as PropertyType | '')}
      >
        <option value="">All property types</option>
        {getLabelOptions(PROPERTY_TYPE_LABELS).map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>

      <Input
        type="date"
        aria-label="From date"
        value={dateFrom}
        onChange={(e) => onDateFromChange(e.target.value)}
      />

      <div className="flex items-center gap-2">
        <Input
          type="date"
          aria-label="To date"
          value={dateTo}
          onChange={(e) => onDateToChange(e.target.value)}
        />
        {hasFilters ? (
          <Button
            type="button"
            variant="outline"
            size="icon"
            title="Reset filters"
            aria-label="Reset filters"
            onClick={onReset}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </Button>
        ) : null}
      </div>
    </div>
  );
}
