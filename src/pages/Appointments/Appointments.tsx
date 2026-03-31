import React, { useEffect, useState } from 'react';
import { apiService } from '../../services/api';
import { Card, Button, Select } from '../../components/atoms';
import { Table } from '../../components/molecules';
import { AppointmentForm } from '../../components/organisms/AppointmentForm';
import type {
  AppointmentDto,
  AppointmentStatus,
  PatientDto,
  DentalServiceDto,
  ClinicDto,
  DentistDto,
} from '../../types';

export const Appointments: React.FC = () => {
  const [clinics, setClinics] = useState<ClinicDto[]>([]);
  const [appointments, setAppointments] = useState<AppointmentDto[]>([]);
  const [patients, setPatients] = useState<PatientDto[]>([]);
  const [services, setServices] = useState<DentalServiceDto[]>([]);
  const [dentists, setDentists] = useState<DentistDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const fetchAllData = async () => {
    try {
      const [appointmentsData, patientsData, servicesData, clinicsData] = await Promise.all([
        apiService.getAllAppointments(),
        apiService.getAllPatients(),
        apiService.getAllServices(),
        apiService.getAllClinics(),
      ]);
      setAppointments(appointmentsData);
      setPatients(patientsData);
      setServices(servicesData);
      setClinics(clinicsData);

      // Fetch dentists for all clinics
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
      setDentists(allDentists);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await fetchAllData();
      setLoading(false);
    };
    loadData();
  }, []);

  const handleStatusChange = async (id: number, status: AppointmentStatus) => {
    try {
      await apiService.updateAppointmentStatus(id, status);
      fetchAllData();
    } catch (error) {
      console.error('Failed to update appointment status:', error);
    }
  };

  const handleSubmit = async (appointment: AppointmentDto) => {
    await apiService.createAppointment(appointment);
    setShowForm(false);
    fetchAllData();
  };

  const statusOptions: { value: AppointmentStatus; label: string }[] = [
    { value: 'SCHEDULED', label: 'Scheduled' },
    { value: 'CONFIRMED', label: 'Confirmed' },
    { value: 'CANCELLED', label: 'Cancelled' },
    { value: 'COMPLETED', label: 'Completed' },
    { value: 'NO_SHOW', label: 'No Show' },
  ];

  // Create lookup maps for patients, services, clinics, and dentists
  const patientMap = new Map(patients.map(p => [p.id, p]));
  const serviceMap = new Map(services.map(s => [s.id, s]));
  const clinicMap = new Map(clinics.map(c => [c.id, c]));
  const dentistMap = new Map(dentists.map(d => [d.id, d]));

  const columns = [
    { key: 'id', header: 'ID' },
    {
      key: 'patientId',
      header: 'Patient',
      render: (item: AppointmentDto) => {
        const patient = patientMap.get(item.patientId);
        return patient
          ? `${patient.firstName} ${patient.lastName}`
          : `Patient ID: ${item.patientId}`;
      },
    },
    {
      key: 'dentistId',
      header: 'Dentist',
      render: (item: AppointmentDto) => {
        const dentist = dentistMap.get(item.dentistId);
        if (dentist && dentist.user) {
          return `${dentist.user.firstName} ${dentist.user.lastName}${
            dentist.specialization ? ` - ${dentist.specialization}` : ''
          }`;
        }
        return `Dentist ID: ${item.dentistId}`;
      },
    },
    {
      key: 'clinicId',
      header: 'Clinic',
      render: (item: AppointmentDto) => {
        const clinic = clinicMap.get(item.clinicId);
        return clinic ? clinic.name : item.clinicId ? `Clinic ID: ${item.clinicId}` : '-';
      },
    },
    {
      key: 'serviceId',
      header: 'Service',
      render: (item: AppointmentDto) => {
        const service = serviceMap.get(item.serviceId);
        return service ? service.name : `Service ID: ${item.serviceId}`;
      },
    },
    {
      key: 'startTime',
      header: 'Start Time',
      render: (item: AppointmentDto) => new Date(item.startTime).toLocaleString(),
    },
    {
      key: 'endTime',
      header: 'End Time',
      render: (item: AppointmentDto) => new Date(item.endTime).toLocaleString(),
    },
    {
      key: 'status',
      header: 'Status',
      render: (item: AppointmentDto) => (
        <Select
          label=""
          options={statusOptions}
          value={item.status}
          onChange={(e) => handleStatusChange(item.id!, e.target.value as AppointmentStatus)}
          className="min-w-32"
        />
      ),
    },
    { key: 'notes', header: 'Notes' },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Appointments</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'Create Appointment'}
        </Button>
      </div>

      {showForm && (
        <Card className="mb-6">
          <AppointmentForm onSubmit={handleSubmit} onCancel={() => setShowForm(false)} />
        </Card>
      )}

      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : (
        <Card>
          <Table data={appointments} columns={columns} />
        </Card>
      )}
    </div>
  );
};
