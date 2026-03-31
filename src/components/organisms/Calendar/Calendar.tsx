import React, { useState } from 'react';
import type { AppointmentDto, PatientDto, DentistDto } from '../../../types';

type ViewType = 'month' | 'week' | 'day';

interface CalendarProps {
  appointments: AppointmentDto[];
  patients: PatientDto[];
  dentists: DentistDto[];
  currentDate: Date;
  onDateChange: (date: Date) => void;
  onAppointmentClick?: (appointment: AppointmentDto) => void;
}

export const Calendar: React.FC<CalendarProps> = ({
  appointments,
  patients,
  dentists,
  currentDate,
  onDateChange,
  onAppointmentClick,
}) => {
  const [view, setView] = useState<ViewType>('month');
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Get first day of month and number of days
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();

  // Create array of days in month
  const days: (number | null)[] = [];
  // Add empty cells for days before month starts
  for (let i = 0; i < startingDayOfWeek; i++) {
    days.push(null);
  }
  // Add days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    days.push(day);
  }


  // Get patient name
  const getPatientName = (patientId: number): string => {
    const patient = patients.find((p) => p.id === patientId);
    return patient ? `${patient.firstName} ${patient.lastName}` : `Patient ${patientId}`;
  };

  // Get dentist name
  const getDentistName = (dentistId: number): string => {
    const dentist = dentists.find((d) => d.id === dentistId);
    if (dentist && dentist.user) {
      return `${dentist.user.firstName} ${dentist.user.lastName}`;
    }
    return `Dentist ${dentistId}`;
  };

  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  const goToPreviousMonth = () => {
    onDateChange(new Date(year, month - 1, 1));
  };

  const goToNextMonth = () => {
    onDateChange(new Date(year, month + 1, 1));
  };

  const goToToday = () => {
    onDateChange(new Date());
  };

  // Weekly view functions
  const getWeekStart = (date: Date): Date => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day; // Get Monday
    return new Date(d.setDate(diff));
  };

  const getWeekDays = (): Date[] => {
    const weekStart = getWeekStart(currentDate);
    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(weekStart);
      day.setDate(weekStart.getDate() + i);
      days.push(day);
    }
    return days;
  };

  const goToPreviousWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() - 7);
    onDateChange(newDate);
  };

  const goToNextWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + 7);
    onDateChange(newDate);
  };

  // Get appointments for a specific date (works for both views)
  const getAppointmentsForDate = (date: Date): AppointmentDto[] => {
    return appointments
      .filter((apt) => {
        const aptDate = new Date(apt.startTime);
        return (
          aptDate.getFullYear() === date.getFullYear() &&
          aptDate.getMonth() === date.getMonth() &&
          aptDate.getDate() === date.getDate()
        );
      })
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  };

  const goToPreviousDay = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() - 1);
    onDateChange(newDate);
  };

  const goToNextDay = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + 1);
    onDateChange(newDate);
  };

  const goToPreviousPeriod = () => {
    if (view === 'month') {
      goToPreviousMonth();
    } else if (view === 'week') {
      goToPreviousWeek();
    } else {
      goToPreviousDay();
    }
  };

  const goToNextPeriod = () => {
    if (view === 'month') {
      goToNextMonth();
    } else if (view === 'week') {
      goToNextWeek();
    } else {
      goToNextDay();
    }
  };

  const formatWeekRange = (): string => {
    const weekDays = getWeekDays();
    const start = weekDays[0];
    const end = weekDays[6];
    if (start.getMonth() === end.getMonth()) {
      return `${monthNames[start.getMonth()]} ${start.getDate()} - ${end.getDate()}, ${start.getFullYear()}`;
    }
    return `${monthNames[start.getMonth()]} ${start.getDate()} - ${monthNames[end.getMonth()]} ${end.getDate()}, ${start.getFullYear()}`;
  };

  const formatDayDate = (): string => {
    return `${monthNames[currentDate.getMonth()]} ${currentDate.getDate()}, ${currentDate.getFullYear()}`;
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {/* Calendar Header */}
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={goToPreviousPeriod}
          className="px-3 py-1 text-gray-600 hover:bg-gray-100 rounded"
        >
          ←
        </button>
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-semibold text-gray-800">
            {view === 'month'
              ? `${monthNames[month]} ${year}`
              : view === 'week'
              ? formatWeekRange()
              : formatDayDate()}
          </h2>
          <button
            onClick={goToToday}
            className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded"
          >
            Today
          </button>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex border border-gray-300 rounded-lg overflow-hidden">
            <button
              onClick={() => setView('month')}
              className={`px-4 py-1 text-sm font-medium ${
                view === 'month'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              Month
            </button>
            <button
              onClick={() => setView('week')}
              className={`px-4 py-1 text-sm font-medium ${
                view === 'week'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              Week
            </button>
            <button
              onClick={() => setView('day')}
              className={`px-4 py-1 text-sm font-medium ${
                view === 'day'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              Day
            </button>
          </div>
          <button
            onClick={goToNextPeriod}
            className="px-3 py-1 text-gray-600 hover:bg-gray-100 rounded"
          >
            →
          </button>
        </div>
      </div>

      {/* Calendar View */}
      {view === 'month' ? (
        <MonthlyView
          days={days}
          year={year}
          month={month}
          getAppointmentsForDate={getAppointmentsForDate}
          getPatientName={getPatientName}
          getDentistName={getDentistName}
          onAppointmentClick={onAppointmentClick}
        />
      ) : view === 'week' ? (
        <WeeklyView
          weekDays={getWeekDays()}
          getAppointmentsForDate={getAppointmentsForDate}
          getPatientName={getPatientName}
          getDentistName={getDentistName}
          onAppointmentClick={onAppointmentClick}
        />
      ) : (
        <DailyView
          date={currentDate}
          getAppointmentsForDate={getAppointmentsForDate}
          getPatientName={getPatientName}
          getDentistName={getDentistName}
          onAppointmentClick={onAppointmentClick}
        />
      )}
    </div>
  );
};

// Monthly View Component
interface MonthlyViewProps {
  days: (number | null)[];
  year: number;
  month: number;
  getAppointmentsForDate: (date: Date) => AppointmentDto[];
  getPatientName: (patientId: number) => string;
  getDentistName: (dentistId: number) => string;
  onAppointmentClick?: (appointment: AppointmentDto) => void;
}

const MonthlyView: React.FC<MonthlyViewProps> = ({
  days,
  year,
  month,
  getAppointmentsForDate,
  getPatientName,
  getDentistName,
  onAppointmentClick,
}) => {
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="grid grid-cols-7 gap-1">
      {/* Day Headers */}
      {dayNames.map((day) => (
        <div key={day} className="p-2 text-center text-sm font-medium text-gray-600">
          {day}
        </div>
      ))}

      {/* Calendar Days */}
      {days.map((day, index) => {
        const date = day !== null ? new Date(year, month, day) : null;
        const dayAppointments = date ? getAppointmentsForDate(date) : [];
        const isToday =
          day !== null &&
          new Date().toDateString() === new Date(year, month, day).toDateString();

        return (
          <div
            key={index}
            className={`
              min-h-32 p-2 border border-gray-200
              ${day === null ? 'bg-gray-50' : 'bg-white hover:bg-gray-50'}
              ${isToday ? 'ring-2 ring-blue-500 bg-blue-50' : ''}
            `}
          >
            {day !== null && (
              <>
                <div
                  className={`
                    text-sm font-medium mb-1
                    ${isToday ? 'text-blue-600' : 'text-gray-700'}
                  `}
                >
                  {day}
                </div>
                <div className="space-y-1 max-h-20 overflow-y-auto">
                  {dayAppointments.slice(0, 3).map((apt) => (
                    <div
                      key={apt.id}
                      className="text-xs p-1.5 bg-blue-100 text-blue-800 rounded cursor-pointer hover:bg-blue-200 transition-colors"
                      title={`Patient: ${getPatientName(apt.patientId)}\nDentist: ${getDentistName(
                        apt.dentistId
                      )}\nTime: ${new Date(apt.startTime).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onAppointmentClick) {
                          onAppointmentClick(apt);
                        }
                      }}
                    >
                      <div className="font-semibold truncate text-blue-900">
                        {getPatientName(apt.patientId)}
                      </div>
                      <div className="text-blue-700 truncate text-[10px]">
                        Dr. {getDentistName(apt.dentistId)}
                      </div>
                      <div className="text-blue-600 text-[10px] font-medium">
                        {new Date(apt.startTime).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>
                  ))}
                  {dayAppointments.length > 3 && (
                    <div
                      className="text-xs text-gray-500 text-center font-medium cursor-pointer hover:text-gray-700"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onAppointmentClick && dayAppointments[3]) {
                          onAppointmentClick(dayAppointments[3]);
                        }
                      }}
                      title="Click to view more appointments"
                    >
                      +{dayAppointments.length - 3} more
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
};

// Weekly View Component
interface WeeklyViewProps {
  weekDays: Date[];
  getAppointmentsForDate: (date: Date) => AppointmentDto[];
  getPatientName: (patientId: number) => string;
  getDentistName: (dentistId: number) => string;
  onAppointmentClick?: (appointment: AppointmentDto) => void;
}

const WeeklyView: React.FC<WeeklyViewProps> = ({
  weekDays,
  getAppointmentsForDate,
  getPatientName,
  getDentistName,
  onAppointmentClick,
}) => {
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const today = new Date();

  return (
    <div className="grid grid-cols-7 gap-2">
      {weekDays.map((date, index) => {
        const dayAppointments = getAppointmentsForDate(date);
        const isToday = date.toDateString() === today.toDateString();
        const dayName = dayNames[date.getDay()];
        const dayNumber = date.getDate();
        const monthName = date.toLocaleDateString('en-US', { month: 'short' });

        return (
          <div
            key={index}
            className={`
              border border-gray-200 rounded-lg p-3
              ${isToday ? 'ring-2 ring-blue-500 bg-blue-50' : 'bg-white'}
            `}
          >
            {/* Day Header */}
            <div className="mb-3 pb-2 border-b border-gray-200">
              <div
                className={`
                  text-sm font-semibold
                  ${isToday ? 'text-blue-600' : 'text-gray-700'}
                `}
              >
                {dayName}
              </div>
              <div
                className={`
                  text-lg font-bold
                  ${isToday ? 'text-blue-600' : 'text-gray-900'}
                `}
              >
                {dayNumber}
              </div>
              <div className="text-xs text-gray-500">{monthName}</div>
            </div>

            {/* Appointments List */}
            <div className="space-y-2" style={{ minHeight: '400px' }}>
              {dayAppointments.length === 0 ? (
                <div className="text-xs text-gray-400 text-center py-4">No appointments</div>
              ) : (
                <>
                  {/* Show first 5 appointments without scrolling */}
                  <div className="space-y-2">
                    {dayAppointments.slice(0, 5).map((apt) => (
                      <div
                        key={apt.id}
                        className="p-2 bg-blue-100 rounded cursor-pointer hover:bg-blue-200 transition-colors"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onAppointmentClick) {
                            onAppointmentClick(apt);
                          }
                        }}
                      >
                        <div className="text-xs font-semibold text-blue-900 mb-1">
                          {new Date(apt.startTime).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                        <div className="text-sm font-bold text-blue-900">
                          {getPatientName(apt.patientId)}
                        </div>
                        <div className="text-xs text-blue-700 mt-1">
                          Dr. {getDentistName(apt.dentistId)}
                        </div>
                        <div className="text-xs text-blue-600 mt-1">
                          {new Date(apt.startTime).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}{' '}
                          -{' '}
                          {new Date(apt.endTime).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                  {/* Remaining appointments with scroll */}
                  {dayAppointments.length > 5 && (
                    <div className="space-y-2 max-h-96 overflow-y-auto mt-2 pt-2 border-t border-gray-200">
                      {dayAppointments.slice(5).map((apt) => (
                  <div
                    key={apt.id}
                    className="p-2 bg-blue-100 rounded cursor-pointer hover:bg-blue-200 transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onAppointmentClick) {
                        onAppointmentClick(apt);
                      }
                    }}
                  >
                    <div className="text-xs font-semibold text-blue-900 mb-1">
                      {new Date(apt.startTime).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                    <div className="text-sm font-bold text-blue-900">
                      {getPatientName(apt.patientId)}
                    </div>
                    <div className="text-xs text-blue-700 mt-1">
                      Dr. {getDentistName(apt.dentistId)}
                    </div>
                        <div className="text-xs text-blue-600 mt-1">
                          {new Date(apt.startTime).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}{' '}
                          -{' '}
                          {new Date(apt.endTime).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </div>
                    ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// Daily View Component
interface DailyViewProps {
  date: Date;
  getAppointmentsForDate: (date: Date) => AppointmentDto[];
  getPatientName: (patientId: number) => string;
  getDentistName: (dentistId: number) => string;
  onAppointmentClick?: (appointment: AppointmentDto) => void;
}

const DailyView: React.FC<DailyViewProps> = ({
  date,
  getAppointmentsForDate,
  getPatientName,
  getDentistName,
  onAppointmentClick,
}) => {
  const dayAppointments = getAppointmentsForDate(date);
  const today = new Date();
  const isToday = date.toDateString() === today.toDateString();
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  const dayName = dayNames[date.getDay()];
  const dayNumber = date.getDate();
  const monthName = monthNames[date.getMonth()];
  const year = date.getFullYear();

  return (
    <div className="max-w-4xl mx-auto">
      {/* Day Header */}
      <div
        className={`
          mb-6 p-4 rounded-lg border-2
          ${isToday ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white'}
        `}
      >
        <div className="flex items-center justify-between">
          <div>
            <div
              className={`
                text-2xl font-bold
                ${isToday ? 'text-blue-600' : 'text-gray-900'}
              `}
            >
              {dayName}
            </div>
            <div className="text-lg text-gray-600">
              {monthName} {dayNumber}, {year}
            </div>
          </div>
          {isToday && (
            <span className="px-3 py-1 bg-blue-600 text-white text-sm font-medium rounded-full">
              Today
            </span>
          )}
        </div>
      </div>

      {/* Appointments List */}
      <div className="space-y-3">
        {dayAppointments.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <p className="text-lg">No appointments scheduled for this day</p>
          </div>
        ) : (
          <>
            {/* Show first 5 appointments without scrolling */}
            <div className="space-y-3">
              {dayAppointments.slice(0, 5).map((apt) => (
                <div
                  key={apt.id}
                  className="p-4 bg-blue-50 border border-blue-200 rounded-lg cursor-pointer hover:bg-blue-100 hover:border-blue-300 transition-all"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onAppointmentClick) {
                      onAppointmentClick(apt);
                    }
                  }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="text-lg font-bold text-blue-900 mb-1">
                        {getPatientName(apt.patientId)}
                      </div>
                      <div className="text-sm text-blue-700 mb-2">
                        Dr. {getDentistName(apt.dentistId)}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-blue-600">
                        <span className="font-medium">
                          {new Date(apt.startTime).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}{' '}
                          -{' '}
                          {new Date(apt.endTime).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span
                        className={`
                          px-3 py-1 rounded-full text-xs font-medium
                          ${
                            apt.status === 'CONFIRMED'
                              ? 'bg-green-100 text-green-800'
                              : apt.status === 'SCHEDULED'
                              ? 'bg-blue-100 text-blue-800'
                              : apt.status === 'CANCELLED'
                              ? 'bg-red-100 text-red-800'
                              : apt.status === 'COMPLETED'
                              ? 'bg-gray-100 text-gray-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }
                        `}
                      >
                        {apt.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {/* Remaining appointments with scroll */}
            {dayAppointments.length > 5 && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="text-sm font-medium text-gray-600 mb-3">
                  More Appointments ({dayAppointments.length - 5})
                </div>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {dayAppointments.slice(5).map((apt) => (
                    <div
                      key={apt.id}
                      className="p-4 bg-blue-50 border border-blue-200 rounded-lg cursor-pointer hover:bg-blue-100 hover:border-blue-300 transition-all"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onAppointmentClick) {
                          onAppointmentClick(apt);
                        }
                      }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="text-lg font-bold text-blue-900 mb-1">
                            {getPatientName(apt.patientId)}
                          </div>
                          <div className="text-sm text-blue-700 mb-2">
                            Dr. {getDentistName(apt.dentistId)}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-blue-600">
                            <span className="font-medium">
                              {new Date(apt.startTime).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}{' '}
                              -{' '}
                              {new Date(apt.endTime).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span
                            className={`
                              px-3 py-1 rounded-full text-xs font-medium
                              ${
                                apt.status === 'CONFIRMED'
                                  ? 'bg-green-100 text-green-800'
                                  : apt.status === 'SCHEDULED'
                                  ? 'bg-blue-100 text-blue-800'
                                  : apt.status === 'CANCELLED'
                                  ? 'bg-red-100 text-red-800'
                                  : apt.status === 'COMPLETED'
                                  ? 'bg-gray-100 text-gray-800'
                                  : 'bg-yellow-100 text-yellow-800'
                              }
                            `}
                          >
                            {apt.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
