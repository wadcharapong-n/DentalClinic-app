import React, { useEffect, useState } from 'react';
import { apiService } from '../../services/api';
import { Card } from '../../components/atoms';
import type { DentistDto } from '../../types';

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({
    patients: 0,
    dentists: 0,
    clinics: 0,
    services: 0,
    appointments: 0,
    payments: 0,
    revenue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [
          patients,
          appointments,
          payments,
          clinics,
          services,
        ] = await Promise.all([
          apiService.getAllPatients(),
          apiService.getAllAppointments(),
          apiService.getAllPayments(),
          apiService.getAllClinics(),
          apiService.getAllServices(),
        ]);

        // Fetch dentists from all clinics
        const allDentists: DentistDto[] = [];
        for (const clinic of clinics) {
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

        const totalRevenue = payments
          .filter((p) => p.status === 'PAID')
          .reduce((sum, p) => sum + (p.amount || 0), 0);

        setStats({
          patients: patients.length,
          dentists: uniqueDentists.length,
          clinics: clinics.length,
          services: services.length,
          appointments: appointments.length,
          payments: payments.length,
          revenue: totalRevenue,
        });
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <Card>
          <div className="text-sm font-medium text-gray-500">Total Patients</div>
          <div className="mt-2 text-3xl font-semibold text-gray-900">{stats.patients}</div>
        </Card>
        <Card>
          <div className="text-sm font-medium text-gray-500">Total Dentists</div>
          <div className="mt-2 text-3xl font-semibold text-gray-900">{stats.dentists}</div>
        </Card>
        <Card>
          <div className="text-sm font-medium text-gray-500">Total Clinics</div>
          <div className="mt-2 text-3xl font-semibold text-gray-900">{stats.clinics}</div>
        </Card>
        <Card>
          <div className="text-sm font-medium text-gray-500">Total Services</div>
          <div className="mt-2 text-3xl font-semibold text-gray-900">{stats.services}</div>
        </Card>
        <Card>
          <div className="text-sm font-medium text-gray-500">Total Appointments</div>
          <div className="mt-2 text-3xl font-semibold text-gray-900">{stats.appointments}</div>
        </Card>
        <Card>
          <div className="text-sm font-medium text-gray-500">Total Payments</div>
          <div className="mt-2 text-3xl font-semibold text-gray-900">{stats.payments}</div>
        </Card>
        <Card>
          <div className="text-sm font-medium text-gray-500">Total Revenue</div>
          <div className="mt-2 text-3xl font-semibold text-gray-900">
            ${stats.revenue.toFixed(2)}
          </div>
        </Card>
      </div>
    </div>
  );
};
