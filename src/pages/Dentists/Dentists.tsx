import React, { useEffect, useState } from 'react';
import { apiService } from '../../services/api';
import { Card, Button } from '../../components/atoms';
import { Table } from '../../components/molecules';
import { DentistForm } from '../../components/organisms/DentistForm';
import type { DentistDto, ClinicDto } from '../../types';

export const Dentists: React.FC = () => {
  const [dentists, setDentists] = useState<DentistDto[]>([]);
  const [clinics, setClinics] = useState<ClinicDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedClinicId, setSelectedClinicId] = useState<number | null>(null);

  useEffect(() => {
    fetchData();
  }, [selectedClinicId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const clinicsData = await apiService.getAllClinics();
      setClinics(clinicsData);

      if (selectedClinicId) {
        const dentistsData = await apiService.getDentistsByClinic(selectedClinicId);
        setDentists(dentistsData);
      } else {
        // Fetch dentists from all clinics
        const allDentists: DentistDto[] = [];
        for (const clinic of clinicsData) {
          if (clinic.id) {
            try {
              const clinicDentists = await apiService.getDentistsByClinic(clinic.id);
              allDentists.push(...clinicDentists);
            } catch (err) {
              console.error(`Failed to fetch dentists for clinic ${clinic.id}:`, err);
            }
          }
        }
        // Remove duplicates based on dentist ID
        const uniqueDentists = Array.from(
          new Map(allDentists.map((d) => [d.id, d])).values()
        );
        setDentists(uniqueDentists);
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (dentist: DentistDto) => {
    try {
      if (dentist.id) {
        await apiService.updateDentistProfile(dentist);
      } else {
        await apiService.createDentistProfile(dentist);
      }
      setShowForm(false);
      fetchData();
    } catch (error) {
      console.error('Failed to save dentist:', error);
      throw error;
    }
  };

  const clinicMap = new Map(clinics.map((c) => [c.id, c]));

  const columns = [
    { key: 'id', header: 'ID' },
    {
      key: 'name',
      header: 'Name',
      render: (item: DentistDto) =>
        item.user
          ? `${item.user.firstName || ''} ${item.user.lastName || ''}`.trim()
          : '-',
    },
    {
      key: 'email',
      header: 'Email',
      render: (item: DentistDto) => item.user?.email || '-',
    },
    {
      key: 'specialization',
      header: 'Specialization',
      render: (item: DentistDto) => item.specialization || '-',
    },
    {
      key: 'clinics',
      header: 'Clinics',
      render: (item: DentistDto) => {
        if (!item.clinicIds || item.clinicIds.length === 0) return '-';
        return item.clinicIds
          .map((id) => clinicMap.get(id)?.name || `Clinic ${id}`)
          .join(', ');
      },
    },
    {
      key: 'bio',
      header: 'Bio',
      render: (item: DentistDto) => (item.bio ? `${item.bio.substring(0, 50)}...` : '-'),
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Dentists</h1>
        <div className="flex gap-2">
          <select
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={selectedClinicId || ''}
            onChange={(e) => setSelectedClinicId(e.target.value ? parseInt(e.target.value) : null)}
          >
            <option value="">All Clinics</option>
            {clinics.map((clinic) => (
              <option key={clinic.id} value={clinic.id}>
                {clinic.name}
              </option>
            ))}
          </select>
          <Button onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : 'Register Dentist'}
          </Button>
        </div>
      </div>

      {showForm && (
        <Card className="mb-6">
          <DentistForm onSubmit={handleSubmit} onCancel={() => setShowForm(false)} />
        </Card>
      )}

      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : (
        <Card>
          <Table data={dentists} columns={columns} />
        </Card>
      )}
    </div>
  );
};
