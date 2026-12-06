import { ReactNode, useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { getErrorMessage, invalidateLeadQueries } from '@/lib/errors';
import {
  getLabelOptions,
  OCCUPANCY_STATUS_LABELS,
  PROPERTY_TYPE_LABELS,
} from '@/lib/formatters';
import { updateLead } from '@/services/leads.service';
import { LeadDetail } from '@/types/admin';

const editLeadSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().min(6).max(30),
  propertyAddress: z.string().trim().min(3).max(200),
  postalCode: z.string().trim().min(3).max(20),
  city: z.string().trim().min(2).max(100),
  propertyType: z.enum([
    'APARTMENT',
    'SINGLE_FAMILY_HOME',
    'MULTI_FAMILY_BUILDING',
    'RESIDENTIAL_INVESTMENT',
  ]),
  numberOfUnits: z.coerce.number().int().min(1).max(5000),
  occupancyStatus: z.enum(['FULLY_RENTED', 'PARTIALLY_RENTED', 'VACANT']),
  estimatedValue: z
    .string()
    .optional()
    .refine((val) => {
      if (!val || val.trim() === '') return true;
      const parsed = Number(val);
      return Number.isFinite(parsed) && parsed >= 0 && parsed <= 1_000_000_000;
    }, 'Must be a valid amount between 0 and 1,000,000,000'),
  message: z.string().max(3000).optional(),
});

type EditLeadFormValues = z.infer<typeof editLeadSchema>;

interface LeadEditModalProps {
  lead: LeadDetail;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function getLeadDefaultValues(lead: LeadDetail): EditLeadFormValues {
  return {
    fullName: lead.fullName,
    email: lead.email,
    phone: lead.phone,
    propertyAddress: lead.propertyAddress,
    postalCode: lead.postalCode,
    city: lead.city,
    propertyType: lead.propertyType,
    numberOfUnits: lead.numberOfUnits,
    occupancyStatus: lead.occupancyStatus,
    estimatedValue:
      lead.estimatedValue !== null ? String(lead.estimatedValue) : '',
    message: lead.message ?? '',
  };
}

function ModalField({
  htmlFor,
  label,
  error,
  children,
}: {
  htmlFor: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error ? <p className="text-xs text-red-700">{error}</p> : null}
    </div>
  );
}

export function LeadEditModal({ lead, open, onOpenChange }: LeadEditModalProps) {
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EditLeadFormValues>({
    resolver: zodResolver(editLeadSchema),
    defaultValues: getLeadDefaultValues(lead),
  });

  useEffect(() => {
    if (open) {
      reset(getLeadDefaultValues(lead));
      setErrorMessage('');
    }
  }, [lead, open, reset]);

  const mutation = useMutation({
    mutationFn: (values: EditLeadFormValues) => {
      const parsedValue =
        values.estimatedValue && values.estimatedValue.trim() !== ''
          ? Math.round(Number(values.estimatedValue))
          : null;

      return updateLead(lead.id, {
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
        propertyAddress: values.propertyAddress,
        postalCode: values.postalCode,
        city: values.city,
        propertyType: values.propertyType,
        numberOfUnits: values.numberOfUnits,
        occupancyStatus: values.occupancyStatus,
        estimatedValue: parsedValue,
        message: values.message?.trim() || null,
      });
    },
    onSuccess: async () => {
      await invalidateLeadQueries(queryClient, lead.id);
      onOpenChange(false);
    },
    onError: (err) => {
      setErrorMessage(getErrorMessage(err, 'Unable to update lead.'));
    },
  });

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Edit Lead Details"
      maxWidthClass="max-w-2xl"
    >
      <form
        onSubmit={handleSubmit((values) => {
          setErrorMessage('');
          mutation.mutate(values);
        })}
        className="space-y-4"
      >
        {errorMessage ? <ErrorMessage message={errorMessage} /> : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <ModalField htmlFor="edit-fullName" label="Owner Name" error={errors.fullName?.message}>
            <Input id="edit-fullName" {...register('fullName')} />
          </ModalField>
          <ModalField htmlFor="edit-email" label="Email" error={errors.email?.message}>
            <Input id="edit-email" type="email" {...register('email')} />
          </ModalField>
          <ModalField htmlFor="edit-phone" label="Phone" error={errors.phone?.message}>
            <Input id="edit-phone" {...register('phone')} />
          </ModalField>
          <ModalField htmlFor="edit-address" label="Property Address" error={errors.propertyAddress?.message}>
            <Input id="edit-address" {...register('propertyAddress')} />
          </ModalField>
          <ModalField htmlFor="edit-postalCode" label="Postal Code" error={errors.postalCode?.message}>
            <Input id="edit-postalCode" {...register('postalCode')} />
          </ModalField>
          <ModalField htmlFor="edit-city" label="City" error={errors.city?.message}>
            <Input id="edit-city" {...register('city')} />
          </ModalField>
          <ModalField htmlFor="edit-propertyType" label="Property Type" error={errors.propertyType?.message}>
            <Select id="edit-propertyType" {...register('propertyType')}>
              {getLabelOptions(PROPERTY_TYPE_LABELS).map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </ModalField>
          <ModalField htmlFor="edit-units" label="Units" error={errors.numberOfUnits?.message}>
            <Input id="edit-units" type="number" min={1} {...register('numberOfUnits')} />
          </ModalField>
          <ModalField htmlFor="edit-occupancy" label="Occupancy Status" error={errors.occupancyStatus?.message}>
            <Select id="edit-occupancy" {...register('occupancyStatus')}>
              {getLabelOptions(OCCUPANCY_STATUS_LABELS).map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </ModalField>
          <ModalField htmlFor="edit-value" label="Estimated Value (EUR)" error={errors.estimatedValue?.message}>
            <Input id="edit-value" type="number" min={0} {...register('estimatedValue')} />
          </ModalField>
        </div>

        <ModalField htmlFor="edit-message" label="Owner Message" error={errors.message?.message}>
          <Textarea id="edit-message" {...register('message')} />
        </ModalField>

        <div className="flex justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={mutation.isPending}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? <LoadingSpinner label="Saving..." /> : 'Save changes'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
