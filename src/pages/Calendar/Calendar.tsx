import React, { useEffect, useState } from 'react';
import { apiService } from '../../services/api';
import { Calendar as AppointmentCalendar } from '../../components/organisms/Calendar';
import { AppointmentDetailModal } from '../../components/organisms/AppointmentDetailModal';
import type {
  AppointmentDto,
  PatientDto,
  DentistDto,
  ClinicDto,
  DentalServiceDto,
} from '../../types';

export const Calendar: React.FC = () => {
  const [appointments, setAppointments] = useState<AppointmentDto[]>([]);
  const [patients, setPatients] = useState<PatientDto[]>([]);
  const [dentists, setDentists] = useState<DentistDto[]>([]);
  const [clinics, setClinics] = useState<ClinicDto[]>([]);
  const [services, setServices] = useState<DentalServiceDto[]>([]);
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] = useState<AppointmentDto | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [appointmentsData, patientsData, clinicsData, servicesData] = await Promise.all([
        apiService.getAllAppointments(),
        apiService.getAllPatients(),
        apiService.getAllClinics(),
        apiService.getAllServices(),
      ]);

      setAppointments(appointmentsData);
      setPatients(patientsData);
      setClinics(clinicsData);
      setServices(servicesData);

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
      // Remove duplicates
      const uniqueDentists = Array.from(
        new Map(allDentists.map((d) => [d.id, d])).values()
      );
      setDentists(uniqueDentists);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAppointmentClick = (appointment: AppointmentDto) => {
    setSelectedAppointment(appointment);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedAppointment(null);
  };

  // Get related data for selected appointment
  const selectedPatient = selectedAppointment
    ? patients.find((p) => p.id === selectedAppointment.patientId)
    : undefined;
  const selectedDentist = selectedAppointment
    ? dentists.find((d) => d.id === selectedAppointment.dentistId)
    : undefined;
  const selectedService = selectedAppointment
    ? services.find((s) => s.id === selectedAppointment.serviceId)
    : undefined;
  const selectedClinic = selectedAppointment
    ? clinics.find((c) => c.id === selectedAppointment.clinicId)
    : undefined;

  if (loading) {
    return <div className="text-center py-8">Loading calendar...</div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Appointment Calendar</h1>
      <AppointmentCalendar
        appointments={appointments}
        patients={patients}
        dentists={dentists}
        currentDate={currentDate}
        onDateChange={setCurrentDate}
        onAppointmentClick={handleAppointmentClick}
      />
      <AppointmentDetailModal
        appointment={selectedAppointment}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        patient={selectedPatient}
        dentist={selectedDentist}
        service={selectedService}
        clinic={selectedClinic}
      />
    </div>
  );
};
