import React, { useEffect, useState } from 'react';
import { apiService } from '../../services/api';
import { Card, Button } from '../../components/atoms';
import { Table } from '../../components/molecules';
import { PatientForm } from '../../components/organisms';
import type { PatientDto } from '../../types';

export const Patients: React.FC = () => {
  const [patients, setPatients] = useState<PatientDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const data = await apiService.getAllPatients();
      setPatients(data);
    } catch (error) {
      console.error('Failed to fetch patients:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (patient: PatientDto) => {
    await apiService.createPatient(patient);
    setShowForm(false);
    fetchPatients();
  };

  const columns = [
    { key: 'id', header: 'ID' },
    { key: 'firstName', header: 'First Name' },
    { key: 'lastName', header: 'Last Name' },
    { key: 'email', header: 'Email' },
    { key: 'phoneNumber', header: 'Phone' },
    {
      key: 'dateOfBirth',
      header: 'Date of Birth',
      render: (item: PatientDto) => item.dateOfBirth || '-',
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Patients</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'Add Patient'}
        </Button>
      </div>

      {showForm && (
        <Card className="mb-6">
          <PatientForm onSubmit={handleSubmit} onCancel={() => setShowForm(false)} />
        </Card>
      )}

      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : (
        <Card>
          <Table data={patients} columns={columns} />
        </Card>
      )}
    </div>
  );
};
