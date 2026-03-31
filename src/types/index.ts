// Authentication Types
export interface AuthRequest {
  email: string;
  password: string;
  tenantId: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  tenantId: string;
  roles: Role[];
}

export interface AuthResponse {
  token: string;
}

export type Role = 'SUPER_ADMIN' | 'CLINIC_ADMIN' | 'DENTIST' | 'STAFF' | 'PATIENT';

// User Types
export interface UserDto {
  id?: number;
  email?: string;
  firstName?: string;
  lastName?: string;
  roles?: Role[];
}

// Dentist Types
export interface DentistDto {
  id?: number;
  user?: UserDto;
  specialization?: string;
  bio?: string;
  clinicIds?: number[];
}

// Patient Types
export interface PatientDto {
  id?: number;
  userId?: number;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  email?: string;
  dateOfBirth?: string;
  gender?: string;
  address?: string;
}

// Clinic Types
export interface ClinicDto {
  id?: number;
  name: string;
  address?: string;
  phoneNumber?: string;
  email?: string;
}

// Service Types
export interface DentalServiceDto {
  id?: number;
  name: string;
  description?: string;
  price: number;
  durationMinutes: number;
}

// Appointment Types
export type AppointmentStatus = 'SCHEDULED' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED' | 'NO_SHOW';

export interface AppointmentDto {
  id?: number;
  patientId: number;
  dentistId: number;
  clinicId?: number;
  serviceId: number;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  notes?: string;
}

// Payment Types
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';

export interface PaymentDto {
  id?: number;
  appointmentId: number;
  amount: number;
  paymentMethod: string;
  status: PaymentStatus;
  paymentTime?: string;
  transactionId?: string;
}

// Business Hours Types
export interface LocalTime {
  hour: number;
  minute: number;
  second?: number;
  nano?: number;
}

export interface BusinessHourDto {
  id?: number;
  dayOfWeek: number;
  openTime?: string | LocalTime; // String format "HH:mm" for requests, LocalTime for responses
  closeTime?: string | LocalTime; // String format "HH:mm" for requests, LocalTime for responses
  closed: boolean;
}

// Report Types
export interface RevenueReport {
  [key: string]: unknown;
}

export interface PatientVolumeReport {
  [key: string]: unknown;
}
