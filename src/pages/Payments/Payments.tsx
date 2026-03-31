import React, { useEffect, useState } from 'react';
import { apiService } from '../../services/api';
import { Card, Button } from '../../components/atoms';
import { Table } from '../../components/molecules';
import { PaymentForm } from '../../components/organisms';
import type { PaymentDto } from '../../types';

export const Payments: React.FC = () => {
  const [payments, setPayments] = useState<PaymentDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      const data = await apiService.getAllPayments();
      setPayments(data);
    } catch (error) {
      console.error('Failed to fetch payments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (payment: PaymentDto) => {
    await apiService.processPayment(payment);
    setShowForm(false);
    fetchPayments();
  };

  const columns = [
    { key: 'id', header: 'ID' },
    { key: 'appointmentId', header: 'Appointment ID' },
    {
      key: 'amount',
      header: 'Amount',
      render: (item: PaymentDto) => `$${item.amount?.toFixed(2) || '0.00'}`,
    },
    { key: 'paymentMethod', header: 'Payment Method' },
    {
      key: 'status',
      header: 'Status',
      render: (item: PaymentDto) => (
        <span
          className={`px-2 py-1 rounded text-xs font-medium ${
            item.status === 'PAID'
              ? 'bg-green-100 text-green-800'
              : item.status === 'PENDING'
              ? 'bg-yellow-100 text-yellow-800'
              : item.status === 'FAILED'
              ? 'bg-red-100 text-red-800'
              : 'bg-gray-100 text-gray-800'
          }`}
        >
          {item.status}
        </span>
      ),
    },
    {
      key: 'paymentTime',
      header: 'Payment Time',
      render: (item: PaymentDto) =>
        item.paymentTime ? new Date(item.paymentTime).toLocaleString() : '-',
    },
    { key: 'transactionId', header: 'Transaction ID' },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Payments</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'Process Payment'}
        </Button>
      </div>

      {showForm && (
        <Card className="mb-6">
          <PaymentForm onSubmit={handleSubmit} onCancel={() => setShowForm(false)} />
        </Card>
      )}

      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : (
        <Card>
          <Table data={payments} columns={columns} />
        </Card>
      )}
    </div>
  );
};
