import React, { useState, useEffect } from 'react';
import { Button, Input, Textarea, Select } from '../../atoms';
import { apiService } from '../../../services/api';
import type { AppointmentDto, PatientDto, DentalServiceDto, ClinicDto, DentistDto } from '../../../types';
import { AxiosError } from 'axios';

interface AppointmentFormProps {
  initialData?: AppointmentDto;
  onSubmit: (appointment: AppointmentDto) => Promise<void>;
  onCancel?: () => void;
}

export const AppointmentForm: React.FC<AppointmentFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState<AppointmentDto>({
    patientId: initialData?.patientId || 0,
    dentistId: initialData?.dentistId || 0,
    clinicId: initialData?.clinicId || 0,
    serviceId: initialData?.serviceId || 0,
    startTime: initialData?.startTime || '',
    endTime: initialData?.endTime || '',
    status: initialData?.status || 'SCHEDULED',
    notes: initialData?.notes || '',
  });
  const [patients, setPatients] = useState<PatientDto[]>([]);
  const [services, setServices] = useState<DentalServiceDto[]>([]);
  const [clinics, setClinics] = useState<ClinicDto[]>([]);
  const [dentists, setDentists] = useState<DentistDto[]>([]);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [patientsData, servicesData, clinicsData] = await Promise.all([
          apiService.getAllPatients(),
          apiService.getAllServices(),
          apiService.getAllClinics(),
        ]);
        setPatients(patientsData);
        setServices(servicesData);
        setClinics(clinicsData);
      } catch (err) {
        console.error('Failed to fetch data:', err);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const fetchDentists = async () => {
      if (formData.clinicId) {
        try {
          const dentistsData = await apiService.getDentistsByClinic(formData.clinicId);
          setDentists(dentistsData);
        } catch (err) {
          console.error('Failed to fetch dentists:', err);
          setDentists([]);
        }
      } else {
        setDentists([]);
      }
    };
    fetchDentists();
  }, [formData.clinicId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await onSubmit(formData);
    } catch (err) {
      setError(  (err as AxiosError)?.response?.data as string || 'Failed to save appointment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    const numFields = ['patientId', 'dentistId', 'serviceId', 'clinicId'];
    setFormData({
      ...formData,
      [name]: numFields.includes(name)
        ? parseInt(value) || 0
        : value,
      // Reset dentist when clinic changes
      ...(name === 'clinicId' ? { dentistId: 0 } : {}),
    });
  };

  const handleStartTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const startTime = e.target.value;
    // Convert datetime-local to ISO string
    const startTimeISO = startTime ? new Date(startTime).toISOString() : '';
    setFormData({
      ...formData,
      startTime: startTimeISO,
      // Auto-calculate end time based on service duration if service is selected
      endTime: formData.serviceId && services.length > 0 && startTime
        ? (() => {
            const service = services.find(s => s.id === formData.serviceId);
            if (service) {
              const start = new Date(startTime);
              const end = new Date(start.getTime() + (service.durationMinutes || 30) * 60000);
              return end.toISOString();
            }
            return formData.endTime;
          })()
        : formData.endTime,
    });
  };

  const patientOptions = patients.map((p) => ({
    value: p.id || 0,
    label: `${p.firstName} ${p.lastName} (ID: ${p.id})`,
  }));

  const serviceOptions = services.map((s) => ({
    value: s.id || 0,
    label: `${s.name} - $${s.price?.toFixed(2)} (${s.durationMinutes} min)`,
  }));
  const clinicOptions = clinics.map((c) => ({
    value: c.id || 0,
    label: c.name,
  }));

  const dentistOptions = dentists.map((d) => ({
    value: d.id || 0,
    label: d.user
      ? `${d.user.firstName} ${d.user.lastName}${d.specialization ? ` - ${d.specialization}` : ''}`
      : `Dentist ID: ${d.id}`,
  }));

  const statusOptions = [
    { value: 'SCHEDULED', label: 'Scheduled' },
    { value: 'CONFIRMED', label: 'Confirmed' },
    { value: 'CANCELLED', label: 'Cancelled' },
    { value: 'COMPLETED', label: 'Completed' },
    { value: 'NO_SHOW', label: 'No Show' },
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
          label="Patient"
          name="patientId"
          value={formData.patientId}
          onChange={handleChange}
          options={[{ value: 0, label: 'Select Patient' }, ...patientOptions]}
          required
        />
        <Select
          label="Clinic"
          name="clinicId"
          value={formData.clinicId}
          onChange={handleChange}
          options={[{ value: 0, label: 'Select Clinic' }, ...clinicOptions]}
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Dentist"
          name="dentistId"
          value={formData.dentistId}
          onChange={handleChange}
          options={[
            { value: 0, label: formData.clinicId ? 'Select Dentist' : 'Select Clinic first' },
            ...dentistOptions,
          ]}
          required
          disabled={!formData.clinicId}
        />
        <Select
          label="Service"
          name="serviceId"
          value={formData.serviceId}
          onChange={handleChange}
          options={[{ value: 0, label: 'Select Service' }, ...serviceOptions]}
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Status"
          name="status"
          value={formData.status}
          onChange={handleChange}
          options={statusOptions}
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Start Time"
          type="datetime-local"
          name="startTime"
          value={
            formData.startTime
              ? new Date(formData.startTime).toISOString().slice(0, 16)
              : ''
          }
          onChange={handleStartTimeChange}
          required
        />
        <Input
          label="End Time"
          type="datetime-local"
          name="endTime"
          value={
            formData.endTime
              ? new Date(formData.endTime).toISOString().slice(0, 16)
              : ''
          }
          onChange={(e) => {
            const endTimeISO = e.target.value ? new Date(e.target.value).toISOString() : '';
            setFormData({ ...formData, endTime: endTimeISO });
          }}
          required
        />
      </div>
      <Textarea
        label="Notes"
        name="notes"
        value={formData.notes}
        onChange={handleChange}
        rows={3}
      />
      <div className="flex gap-2 justify-end">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={loading}>
          {loading ? 'Saving...' : 'Save'}
        </Button>
      </div>
    </form>
  );
};
