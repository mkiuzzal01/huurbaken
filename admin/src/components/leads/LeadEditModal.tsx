import { useState } from 'react';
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
import { OCCUPANCY_STATUS_LABELS, PROPERTY_TYPE_LABELS } from '@/lib/formatters';
import { ApiError } from '@/services/api-client';
import { updateLead } from '@/services/leads.service';
import { LeadDetail, OccupancyStatus, PropertyType } from '@/types/admin';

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
  estimatedValue: z.string().optional(),
  message: z.string().max(3000).optional(),
});

type EditLeadFormValues = z.infer<typeof editLeadSchema>;

interface LeadEditModalProps {
  lead: LeadDetail;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LeadEditModal({ lead, open, onOpenChange }: LeadEditModalProps) {
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EditLeadFormValues>({
    resolver: zodResolver(editLeadSchema),
    defaultValues: {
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
    },
  });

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
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['lead', lead.id] }),
        queryClient.invalidateQueries({ queryKey: ['leads'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      ]);
      onOpenChange(false);
    },
    onError: (err) => {
      setErrorMessage(
        err instanceof ApiError ? err.message : 'Unable to update lead.',
      );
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
          <div className="space-y-1">
            <Label htmlFor="edit-fullName">Owner Name</Label>
            <Input id="edit-fullName" {...register('fullName')} />
            {errors.fullName ? (
              <p className="text-xs text-red-700">{errors.fullName.message}</p>
            ) : null}
          </div>
          <div className="space-y-1">
            <Label htmlFor="edit-email">Email</Label>
            <Input id="edit-email" type="email" {...register('email')} />
            {errors.email ? (
              <p className="text-xs text-red-700">{errors.email.message}</p>
            ) : null}
          </div>
          <div className="space-y-1">
            <Label htmlFor="edit-phone">Phone</Label>
            <Input id="edit-phone" {...register('phone')} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="edit-address">Property Address</Label>
            <Input id="edit-address" {...register('propertyAddress')} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="edit-postalCode">Postal Code</Label>
            <Input id="edit-postalCode" {...register('postalCode')} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="edit-city">City</Label>
            <Input id="edit-city" {...register('city')} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="edit-propertyType">Property Type</Label>
            <Select id="edit-propertyType" {...register('propertyType')}>
              {(Object.keys(PROPERTY_TYPE_LABELS) as PropertyType[]).map((key) => (
                <option key={key} value={key}>
                  {PROPERTY_TYPE_LABELS[key]}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="edit-units">Units</Label>
            <Input id="edit-units" type="number" min={1} {...register('numberOfUnits')} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="edit-occupancy">Occupancy Status</Label>
            <Select id="edit-occupancy" {...register('occupancyStatus')}>
              {(Object.keys(OCCUPANCY_STATUS_LABELS) as OccupancyStatus[]).map(
                (key) => (
                  <option key={key} value={key}>
                    {OCCUPANCY_STATUS_LABELS[key]}
                  </option>
                ),
              )}
            </Select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="edit-value">Estimated Value (EUR)</Label>
            <Input id="edit-value" type="number" min={0} {...register('estimatedValue')} />
          </div>
        </div>

        <div className="space-y-1">
          <Label htmlFor="edit-message">Owner Message</Label>
          <Textarea id="edit-message" {...register('message')} />
        </div>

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
