import React, { useEffect, useState } from 'react';
import { apiService } from '../../services/api';
import { Card } from '../../components/atoms';
import type { RevenueReport, PatientVolumeReport } from '../../types';

export const Reports: React.FC = () => {
  const [revenueReport, setRevenueReport] = useState<RevenueReport | null>(null);
  const [patientVolumeReport, setPatientVolumeReport] = useState<PatientVolumeReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const [revenue, patientVolume] = await Promise.all([
        apiService.getRevenueReport(),
        apiService.getPatientVolumeReport(),
      ]);
      setRevenueReport(revenue);
      setPatientVolumeReport(patientVolume);
    } catch (error) {
      console.error('Failed to fetch reports:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Reports</h1>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="Revenue Report">
          <pre className="text-sm overflow-auto">
            {/* {JSON.stringify(revenueReport, null, 2)} */}
            <div className="mt-2 text-3xl font-semibold text-gray-900">{revenueReport?.totalRevenue as number}</div>
          </pre>
        </Card>
        <Card title="Patient Volume Report">
          <pre className="text-sm overflow-auto">
            {/* {JSON.stringify(patientVolumeReport, null, 2)} */}
            <div className="mt-2 text-3xl font-semibold text-gray-900">{patientVolumeReport?.patientVolume as number}</div>
            
          </pre>
        </Card>
      </div>
    </div>
  );
};
