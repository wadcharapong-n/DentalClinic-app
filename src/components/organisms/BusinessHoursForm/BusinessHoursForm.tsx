import React, { useState, useEffect } from 'react';
import { Button, Input } from '../../atoms';
import { apiService } from '../../../services/api';
import type { BusinessHourDto, LocalTime } from '../../../types';

// Helper to convert LocalTime to string format "HH:mm"
const localTimeToString = (time: LocalTime | undefined): string => {
  if (!time) return '09:00';
  const hour = String(time.hour || 0).padStart(2, '0');
  const minute = String(time.minute || 0).padStart(2, '0');
  return `${hour}:${minute}`;
};

// Helper to convert string format "HH:mm" to LocalTime (for display/editing)
const stringToLocalTime = (timeString: string | undefined): LocalTime => {
  if (!timeString || typeof timeString === 'object') {
    // If it's already a LocalTime object
    if (typeof timeString === 'object' && 'hour' in timeString) {
      return timeString as LocalTime;
    }
    return { hour: 9, minute: 0 };
  }
  const [hour, minute] = timeString.split(':').map(Number);
  return { hour: hour || 9, minute: minute || 0 };
};

interface BusinessHoursFormProps {
  onSave?: () => void;
}

const DAYS_OF_WEEK = [
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
];

export const BusinessHoursForm: React.FC<BusinessHoursFormProps> = ({ onSave }) => {
  const [businessHours, setBusinessHours] = useState<BusinessHourDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    fetchBusinessHours();
  }, []);

  const fetchBusinessHours = async () => {
    try {
      setLoading(true);
      const data = await apiService.getBusinessHours();
      
      // Initialize missing days
      const existingDays = new Set(data.map(bh => bh.dayOfWeek));
      const missingDays = DAYS_OF_WEEK.filter(day => !existingDays.has(day.value));
      const newHours: BusinessHourDto[] = missingDays.map(day => ({
        dayOfWeek: day.value,
        closed: true,
        openTime: '09:00',
        closeTime: '17:00',
      }));
      
      // Ensure all days have proper structure - convert LocalTime to string if needed
      const allHours = [...data, ...newHours].map(bh => ({
        ...bh,
        openTime: typeof bh.openTime === 'string' 
          ? bh.openTime 
          : bh.openTime 
            ? localTimeToString(bh.openTime as LocalTime)
            : '09:00',
        closeTime: typeof bh.closeTime === 'string'
          ? bh.closeTime
          : bh.closeTime
            ? localTimeToString(bh.closeTime as LocalTime)
            : '17:00',
      }));
      
      setBusinessHours(allHours.sort((a, b) => a.dayOfWeek - b.dayOfWeek));
    } catch (err) {
      console.error('Failed to fetch business hours:', err);
      setError('Failed to load business hours');
    } finally {
      setLoading(false);
    }
  };

  const handleDayChange = (dayOfWeek: number, field: string, value: string | boolean) => {
    setBusinessHours(prev => {
      const updated = prev.map(bh => {
        if (bh.dayOfWeek === dayOfWeek) {
          if (field === 'closed') {
            return { ...bh, closed: value as boolean };
          } else if (field === 'openTime') {
            return {
              ...bh,
              openTime: value as string, // Store as "HH:mm" string
            };
          } else if (field === 'closeTime') {
            return {
              ...bh,
              closeTime: value as string, // Store as "HH:mm" string
            };
          }
        }
        return bh;
      });
      return updated;
    });
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError('');
      
      // Update each business hour - ensure times are strings
      for (const bh of businessHours) {
        const businessHourToSend: BusinessHourDto = {
          id: bh.id,
          dayOfWeek: bh.dayOfWeek,
          closed: bh.closed,
          openTime: typeof bh.openTime === 'string' ? bh.openTime : localTimeToString(bh.openTime as LocalTime),
          closeTime: typeof bh.closeTime === 'string' ? bh.closeTime : localTimeToString(bh.closeTime as LocalTime),
        };
        await apiService.updateBusinessHour(businessHourToSend);
      }
      
      if (onSave) {
        onSave();
      }
    } catch (err) {
      setError('Failed to save business hours. Please try again.');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const formatTime = (time: string | LocalTime | undefined): string => {
    if (!time) return '09:00';
    if (typeof time === 'string') return time;
    return localTimeToString(time);
  };

  if (loading) {
    return <div className="text-center py-4">Loading business hours...</div>;
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}
      
      <div className="space-y-3">
        {DAYS_OF_WEEK.map((day) => {
          const businessHour = businessHours.find(bh => bh.dayOfWeek === day.value) || {
            dayOfWeek: day.value,
            closed: true,
            openTime: '09:00',
            closeTime: '17:00',
          };

          return (
            <div
              key={day.value}
              className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg"
            >
              <div className="w-24 font-medium text-gray-700">{day.label}</div>
              
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={!businessHour.closed}
                  onChange={(e) => handleDayChange(day.value, 'closed', !e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-600">Open</span>
              </div>

              {!businessHour.closed && (
                <>
                  <div className="flex items-center gap-2">
                    <label className="text-sm text-gray-600">Open:</label>
                    <Input
                      type="time"
                      value={formatTime(businessHour.openTime)}
                      onChange={(e) => {
                        handleDayChange(day.value, 'openTime', e.target.value);
                      }}
                      className="w-32"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-sm text-gray-600">Close:</label>
                    <Input
                      type="time"
                      value={formatTime(businessHour.closeTime)}
                      onChange={(e) => {
                        handleDayChange(day.value, 'closeTime', e.target.value);
                      }}
                      className="w-32"
                    />
                  </div>
                </>
              )}

              {businessHour.closed && (
                <span className="text-sm text-gray-400 italic">Closed</span>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex justify-end pt-4">
        <Button onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Business Hours'}
        </Button>
      </div>
    </div>
  );
};
