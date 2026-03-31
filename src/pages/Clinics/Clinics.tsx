import React, { useEffect, useState } from 'react';
import { apiService } from '../../services/api';
import { Card, Button, Input } from '../../components/atoms';
import { Table } from '../../components/molecules';
import { BusinessHoursForm } from '../../components/organisms/BusinessHoursForm';
import type { ClinicDto } from '../../types';

export const Clinics: React.FC = () => {
  const [clinics, setClinics] = useState<ClinicDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showBusinessHours, setShowBusinessHours] = useState(false);
  const [formData, setFormData] = useState<ClinicDto>({
    name: '',
    address: '',
    phoneNumber: '',
    email: '',
  });

  useEffect(() => {
    fetchClinics();
  }, []);

  const fetchClinics = async () => {
    try {
      const data = await apiService.getAllClinics();
      setClinics(data);
    } catch (error) {
      console.error('Failed to fetch clinics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiService.createClinic(formData);
      setShowForm(false);
      setFormData({ name: '', address: '', phoneNumber: '', email: '' });
      fetchClinics();
    } catch (error) {
      console.error('Failed to create clinic:', error);
    }
  };

  const columns = [
    { key: 'id', header: 'ID' },
    { key: 'name', header: 'Name' },
    { key: 'address', header: 'Address' },
    { key: 'phoneNumber', header: 'Phone' },
    { key: 'email', header: 'Email' },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Clinics</h1>
        <div className="flex gap-2">
          <Button
            variant={showBusinessHours ? 'outline' : 'primary'}
            onClick={() => {
              setShowBusinessHours(!showBusinessHours);
              setShowForm(false);
            }}
          >
            {showBusinessHours ? 'Hide Business Hours' : 'Manage Business Hours'}
          </Button>
          <Button onClick={() => {
            setShowForm(!showForm);
            setShowBusinessHours(false);
          }}>
            {showForm ? 'Cancel' : 'Add Clinic'}
          </Button>
        </div>
      </div>

      {showBusinessHours && (
        <Card className="mb-6" title="Business Hours">
          <BusinessHoursForm onSave={() => {
            // Optionally refresh data or show success message
          }} />
        </Card>
      )}

      {showForm && (
        <Card className="mb-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <Input
              label="Address"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            />
            <Input
              label="Phone Number"
              value={formData.phoneNumber}
              onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
            />
            <Input
              label="Email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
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
          <Table data={clinics} columns={columns} />
        </Card>
      )}
    </div>
  );
};
