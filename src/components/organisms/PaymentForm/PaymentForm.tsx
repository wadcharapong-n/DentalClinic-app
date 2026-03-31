import React, { useState, useEffect } from 'react';
import { Button, Input, Select } from '../../atoms';
import { apiService } from '../../../services/api';
import type { PaymentDto, AppointmentDto } from '../../../types';

interface PaymentFormProps {
  initialData?: PaymentDto;
  onSubmit: (payment: PaymentDto) => Promise<void>;
  onCancel?: () => void;
}

export const PaymentForm: React.FC<PaymentFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState<PaymentDto>({
    appointmentId: initialData?.appointmentId || 0,
    amount: initialData?.amount || 0,
    paymentMethod: initialData?.paymentMethod || '',
    status: initialData?.status || 'PENDING',
    transactionId: initialData?.transactionId || '',
  });
  const [appointments, setAppointments] = useState<AppointmentDto[]>([]);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const data = await apiService.getAllAppointments();
        setAppointments(data);
      } catch (err) {
        console.error('Failed to fetch appointments:', err);
      }
    };
    fetchAppointments();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await onSubmit(formData);
    } catch (err) {
      setError('Failed to process payment. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]:
        name === 'appointmentId'
          ? parseInt(value) || 0
          : name === 'amount'
          ? parseFloat(value) || 0
          : value,
    });
  };

  const appointmentOptions = appointments.map((a) => ({
    value: a.id || 0,
    label: `Appointment #${a.id} - Patient ${a.patientId} (${new Date(a.startTime).toLocaleDateString()})`,
  }));

  const paymentMethodOptions = [
    { value: 'CASH', label: 'Cash' },
    { value: 'CREDIT_CARD', label: 'Credit Card' },
    { value: 'DEBIT_CARD', label: 'Debit Card' },
    { value: 'CHECK', label: 'Check' },
    { value: 'ONLINE', label: 'Online' },
  ];

  const statusOptions = [
    { value: 'PENDING', label: 'Pending' },
    { value: 'PAID', label: 'Paid' },
    { value: 'FAILED', label: 'Failed' },
    { value: 'REFUNDED', label: 'Refunded' },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}
      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Appointment"
          name="appointmentId"
          value={formData.appointmentId}
          onChange={handleChange}
          options={[{ value: 0, label: 'Select Appointment' }, ...appointmentOptions]}
          required
        />
        <Input
          label="Amount"
          type="number"
          step="0.01"
          name="amount"
          value={formData.amount}
          onChange={handleChange}
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Payment Method"
          name="paymentMethod"
          value={formData.paymentMethod}
          onChange={handleChange}
          options={[{ value: '', label: 'Select Payment Method' }, ...paymentMethodOptions]}
          required
        />
        <Select
          label="Status"
          name="status"
          value={formData.status}
          onChange={handleChange}
          options={statusOptions}
          required
        />
      </div>
      <Input
        label="Transaction ID (Optional)"
        type="text"
        name="transactionId"
        value={formData.transactionId}
        onChange={handleChange}
        placeholder="Enter transaction ID if available"
      />
      <div className="flex gap-2 justify-end">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={loading}>
          {loading ? 'Processing...' : 'Process Payment'}
        </Button>
      </div>
    </form>
  );
};
