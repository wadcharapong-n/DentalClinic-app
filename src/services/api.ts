import axios, { AxiosInstance } from 'axios';
import type {
  AuthRequest,
  AuthResponse,
  RegisterRequest,
  PatientDto,
  ClinicDto,
  DentalServiceDto,
  AppointmentDto,
  PaymentDto,
  BusinessHourDto,
  RevenueReport,
  PatientVolumeReport,
  AppointmentStatus,
  DentistDto,
} from '../types';

const API_BASE_URL = 'http://localhost:8080/api';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor to include auth token
    this.api.interceptors.request.use((config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }

  // Authentication
  async login(request: AuthRequest): Promise<AuthResponse> {
    const response = await axios.post<AuthResponse>(
      `${API_BASE_URL}/v1/auth/login`,
      request
    );
    return response.data;
  }

  async register(request: RegisterRequest): Promise<AuthResponse> {
    const response = await axios.post<AuthResponse>(
      `${API_BASE_URL}/v1/auth/register`,
      request
    );
    return response.data;
  }

  // Patients
  async getAllPatients(): Promise<PatientDto[]> {
    const response = await this.api.get<PatientDto[]>('/v1/patients');
    return response.data;
  }

  async createPatient(patient: PatientDto): Promise<PatientDto> {
    const response = await this.api.post<PatientDto>('/v1/patients', patient);
    return response.data;
  }

  async getMyProfile(userId: number): Promise<PatientDto> {
    const response = await this.api.get<PatientDto>('/v1/patients/me', {
      params: { userId },
    });
    return response.data;
  }

  // Clinics
  async getAllClinics(): Promise<ClinicDto[]> {
    const response = await this.api.get<ClinicDto[]>('/v1/clinics');
    return response.data;
  }

  async createClinic(clinic: ClinicDto): Promise<ClinicDto> {
    const response = await this.api.post<ClinicDto>('/v1/clinics', clinic);
    return response.data;
  }

  // Services
  async getAllServices(): Promise<DentalServiceDto[]> {
    const response = await this.api.get<DentalServiceDto[]>('/v1/clinics/services');
    return response.data;
  }

  async createService(service: DentalServiceDto): Promise<DentalServiceDto> {
    const response = await this.api.post<DentalServiceDto>('/v1/clinics/services', service);
    return response.data;
  }

  // Business Hours
  async getBusinessHours(): Promise<BusinessHourDto[]> {
    const response = await this.api.get<BusinessHourDto[]>('/v1/clinics/business-hours');
    return response.data;
  }

  async updateBusinessHour(businessHour: BusinessHourDto): Promise<BusinessHourDto> {
    const response = await this.api.put<BusinessHourDto>(
      '/v1/clinics/business-hours',
      businessHour
    );
    return response.data;
  }

  // Appointments
  async getAllAppointments(): Promise<AppointmentDto[]> {
    const response = await this.api.get<AppointmentDto[]>('/v1/appointments');
    return response.data;
  }

  async createAppointment(appointment: AppointmentDto): Promise<AppointmentDto> {
    const response = await this.api.post<AppointmentDto>('/v1/appointments', appointment);
    return response.data;
  }

  async updateAppointmentStatus(
    id: number,
    status: AppointmentStatus
  ): Promise<AppointmentDto> {
    const response = await this.api.patch<AppointmentDto>(
      `/v1/appointments/${id}/status`,
      null,
      {
        params: { status },
      }
    );
    return response.data;
  }

  // Payments
  async getAllPayments(): Promise<PaymentDto[]> {
    const response = await this.api.get<PaymentDto[]>('/v1/payments');
    return response.data;
  }

  async processPayment(payment: PaymentDto): Promise<PaymentDto> {
    const response = await this.api.post<PaymentDto>('/v1/payments', payment);
    return response.data;
  }

  // Reports
  async getRevenueReport(): Promise<RevenueReport> {
    const response = await this.api.get<RevenueReport>('/v1/reports/revenue');
    return response.data;
  }

  async getPatientVolumeReport(): Promise<PatientVolumeReport> {
    const response = await this.api.get<PatientVolumeReport>('/v1/reports/patient-volume');
    return response.data;
  }

  // Dentists
  async getDentistProfile(): Promise<DentistDto> {
    const response = await this.api.get<DentistDto>('/v1/dentists/profile');
    return response.data;
  }

  async createDentistProfile(dentist: DentistDto): Promise<DentistDto> {
    const response = await this.api.post<DentistDto>('/v1/dentists/profile', dentist);
    return response.data;
  }

  async updateDentistProfile(dentist: DentistDto): Promise<DentistDto> {
    const response = await this.api.put<DentistDto>('/v1/dentists/profile', dentist);
    return response.data;
  }

  async getDentistsByClinic(clinicId: number): Promise<DentistDto[]> {
    const response = await this.api.get<DentistDto[]>(`/v1/dentists/clinic/${clinicId}`);
    return response.data;
  }

  async getPatientHistory(patientId: number): Promise<AppointmentDto[]> {
    const response = await this.api.get<AppointmentDto[]>(`/v1/dentists/patient/${patientId}/history`);
    return response.data;
  }

  async checkDentistAvailability(
    dentistId: number,
    start: string,
    end: string
  ): Promise<boolean> {
    const response = await this.api.get<boolean>(`/v1/dentists/availability/${dentistId}`, {
      params: { start, end },
    });
    return response.data;
  }

  async getMyAppointments(): Promise<AppointmentDto[]> {
    const response = await this.api.get<AppointmentDto[]>('/v1/dentists/appointments');
    return response.data;
  }
}

export const apiService = new ApiService();
