import React, { useEffect, useState } from 'react';
import { apiService } from '../../services/api';
import { Card, Button, Input, Textarea } from '../../components/atoms';
import { Table } from '../../components/molecules';
import type { DentalServiceDto } from '../../types';

export const Services: React.FC = () => {
  const [services, setServices] = useState<DentalServiceDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<DentalServiceDto>({
    name: '',
    description: '',
    price: 0,
    durationMinutes: 30,
  });

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const data = await apiService.getAllServices();
      setServices(data);
    } catch (error) {
      console.error('Failed to fetch services:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiService.createService(formData);
      setShowForm(false);
      setFormData({ name: '', description: '', price: 0, durationMinutes: 30 });
      fetchServices();
    } catch (error) {
      console.error('Failed to create service:', error);
    }
  };

  const columns = [
    { key: 'id', header: 'ID' },
    { key: 'name', header: 'Name' },
    { key: 'description', header: 'Description' },
    {
      key: 'price',
      header: 'Price',
      render: (item: DentalServiceDto) => `$${item.price?.toFixed(2) || '0.00'}`,
    },
    { key: 'durationMinutes', header: 'Duration (minutes)' },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Services</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'Add Service'}
        </Button>
      </div>

      {showForm && (
        <Card className="mb-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <Textarea
              label="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
            <Input
              label="Price"
              type="number"
              step="0.01"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
              required
            />
            <Input
              label="Duration (minutes)"
              type="number"
              value={formData.durationMinutes}
              onChange={(e) =>
                setFormData({ ...formData, durationMinutes: parseInt(e.target.value) })
              }
              required
            />
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        </Card>
      )}

      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : (
        <Card>
          <Table data={services} columns={columns} />
        </Card>
      )}
    </div>
  );
};
