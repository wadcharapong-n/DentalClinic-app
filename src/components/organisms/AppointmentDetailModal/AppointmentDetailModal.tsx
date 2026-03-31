import React from 'react';
import { Modal } from '../../atoms';
import type { AppointmentDto, PatientDto, DentistDto, DentalServiceDto, ClinicDto } from '../../../types';

interface AppointmentDetailModalProps {
  appointment: AppointmentDto | null;
  isOpen: boolean;
  onClose: () => void;
  patient?: PatientDto;
  dentist?: DentistDto;
  service?: DentalServiceDto;
  clinic?: ClinicDto;
}

export const AppointmentDetailModal: React.FC<AppointmentDetailModalProps> = ({
  appointment,
  isOpen,
  onClose,
  patient,
  dentist,
  service,
  clinic,
}) => {
  if (!appointment) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return 'bg-green-100 text-green-800';
      case 'SCHEDULED':
        return 'bg-blue-100 text-blue-800';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      case 'COMPLETED':
        return 'bg-gray-100 text-gray-800';
      case 'NO_SHOW':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Appointment Details">
      <div className="space-y-4">
        {/* Status Badge */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-600">Status:</span>
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
              appointment.status
            )}`}
          >
            {appointment.status}
          </span>
        </div>

        {/* Patient Information */}
        <div className="border-t border-gray-200 pt-4">
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Patient Information</h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-sm text-gray-500">Name:</span>
              <p className="text-sm font-medium text-gray-900">
                {patient
                  ? `${patient.firstName} ${patient.lastName}`
                  : `Patient ID: ${appointment.patientId}`}
              </p>
            </div>
            {patient?.email && (
              <div>
                <span className="text-sm text-gray-500">Email:</span>
                <p className="text-sm text-gray-900">{patient.email}</p>
              </div>
            )}
            {patient?.phoneNumber && (
              <div>
                <span className="text-sm text-gray-500">Phone:</span>
                <p className="text-sm text-gray-900">{patient.phoneNumber}</p>
              </div>
            )}
          </div>
        </div>

        {/* Dentist Information */}
        <div className="border-t border-gray-200 pt-4">
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Dentist Information</h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-sm text-gray-500">Name:</span>
              <p className="text-sm font-medium text-gray-900">
                {dentist && dentist.user
                  ? `Dr. ${dentist.user.firstName} ${dentist.user.lastName}`
                  : `Dentist ID: ${appointment.dentistId}`}
              </p>
            </div>
            {dentist?.specialization && (
              <div>
                <span className="text-sm text-gray-500">Specialization:</span>
                <p className="text-sm text-gray-900">{dentist.specialization}</p>
              </div>
            )}
          </div>
        </div>

        {/* Service Information */}
        <div className="border-t border-gray-200 pt-4">
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Service Information</h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-sm text-gray-500">Service:</span>
              <p className="text-sm font-medium text-gray-900">
                {service ? service.name : `Service ID: ${appointment.serviceId}`}
              </p>
            </div>
            {service && (
              <>
                <div>
                  <span className="text-sm text-gray-500">Price:</span>
                  <p className="text-sm text-gray-900">${service.price?.toFixed(2) || '0.00'}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-500">Duration:</span>
                  <p className="text-sm text-gray-900">{service.durationMinutes} minutes</p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Clinic Information */}
        {clinic && appointment.clinicId && (
          <div className="border-t border-gray-200 pt-4">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">Clinic Information</h4>
            <div>
              <span className="text-sm text-gray-500">Clinic:</span>
              <p className="text-sm font-medium text-gray-900">{clinic.name}</p>
            </div>
            {clinic.address && (
              <div className="mt-2">
                <span className="text-sm text-gray-500">Address:</span>
                <p className="text-sm text-gray-900">{clinic.address}</p>
              </div>
            )}
          </div>
        )}

        {/* Appointment Time */}
        <div className="border-t border-gray-200 pt-4">
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Appointment Time</h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-sm text-gray-500">Start Time:</span>
              <p className="text-sm font-medium text-gray-900">
                {new Date(appointment.startTime).toLocaleString()}
              </p>
            </div>
            <div>
              <span className="text-sm text-gray-500">End Time:</span>
              <p className="text-sm font-medium text-gray-900">
                {new Date(appointment.endTime).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Notes */}
        {appointment.notes && (
          <div className="border-t border-gray-200 pt-4">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">Notes</h4>
            <p className="text-sm text-gray-900 whitespace-pre-wrap">{appointment.notes}</p>
          </div>
        )}

        {/* Appointment ID */}
        <div className="border-t border-gray-200 pt-4">
          <span className="text-xs text-gray-400">Appointment ID: {appointment.id}</span>
        </div>
      </div>
    </Modal>
  );
};
