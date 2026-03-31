import React, { useState, useEffect } from 'react';
import { Button, Input, Textarea, Select } from '../../atoms';
import { apiService } from '../../../services/api';
import type { DentistDto, ClinicDto } from '../../../types';

interface DentistFormProps {
  initialData?: DentistDto;
  onSubmit: (dentist: DentistDto) => Promise<void>;
  onCancel?: () => void;
}

export const DentistForm: React.FC<DentistFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState<DentistDto>({
    user: {
      firstName: initialData?.user?.firstName || '',
      lastName: initialData?.user?.lastName || '',
      email: initialData?.user?.email || '',
      roles: ['DENTIST'],
    },
    specialization: initialData?.specialization || '',
    bio: initialData?.bio || '',
    clinicIds: initialData?.clinicIds || [],
  });
  const [clinics, setClinics] = useState<ClinicDto[]>([]);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchClinics = async () => {
      try {
        const clinicsData = await apiService.getAllClinics();
        setClinics(clinicsData);
      } catch (err) {
        console.error('Failed to fetch clinics:', err);
      }
    };
    fetchClinics();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await onSubmit(formData);
    } catch (err) {
      setError('Failed to save dentist. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    
    if (name === 'firstName' || name === 'lastName' || name === 'email') {
      setFormData({
        ...formData,
        user: {
          ...formData.user,
          [name]: value,
        },
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const handleClinicChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedOptions = Array.from(e.target.selectedOptions, (option) =>
      parseInt(option.value)
    );
    setFormData({
      ...formData,
      clinicIds: selectedOptions,
    });
  };

  const clinicOptions = clinics.map((c) => ({
    value: c.id || 0,
    label: c.name,
  }));

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="First Name"
          type="text"
          name="firstName"
          value={formData.user?.firstName || ''}
          onChange={handleChange}
          required
        />
        <Input
          label="Last Name"
          type="text"
          name="lastName"
          value={formData.user?.lastName || ''}
          onChange={handleChange}
          required
        />
      </div>
      <Input
        label="Email"
        type="email"
        name="email"
        value={formData.user?.email || ''}
        onChange={handleChange}
        required
      />
      <Input
        label="Specialization"
        type="text"
        name="specialization"
        value={formData.specialization}
        onChange={handleChange}
        placeholder="e.g., Orthodontics, Oral Surgery"
      />
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Clinics <span className="text-red-500">*</span>
        </label>
        <select
          name="clinicIds"
          multiple
          value={formData.clinicIds?.map(String) || []}
          onChange={handleClinicChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent min-h-32"
          required
        >
          {clinicOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <p className="mt-1 text-sm text-gray-500">
          Hold Ctrl (Cmd on Mac) to select multiple clinics
        </p>
      </div>
      <Textarea
        label="Bio"
        name="bio"
        value={formData.bio}
        onChange={handleChange}
        rows={4}
        placeholder="Brief description about the dentist..."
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
