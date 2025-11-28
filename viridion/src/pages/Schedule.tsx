import { useState } from 'react';
import { Calendar, Clock, Droplets, Plus, Trash2, Edit2, Save } from 'lucide-react';
import PageHeader from '../components/PageHeader';
interface ScheduleItem {
id: string;
name: string;
time: string;
days: string[];
duration: number;
enabled: boolean;
}
const Schedule = () => {
const [schedules, setSchedules] = useState<ScheduleItem[]>([
{
id: '1',
name: 'Morning Watering',
time: '07:00',
days: ['Mon', 'Wed', 'Fri'],
duration: 15,
enabled: true
},
{
id: '2',
name: 'Evening Watering',
time: '18:30',
days: ['Tue', 'Thu', 'Sat'],
duration: 10,
enabled: true
}
]);
const [isAdding, setIsAdding] = useState(false);
const [editingId, setEditingId] = useState<string | null>(null);
const [newSchedule, setNewSchedule] = useState<Partial<ScheduleItem>>({
name: '',
time: '08:00',
days: [],
duration: 10,
enabled: true
});
const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const toggleDay = (day: string, schedule: Partial<ScheduleItem>) => {
const days = schedule.days || [];
if (days.includes(day)) {
return days.filter(d => d !== day);
} else {
return [...days, day];
}
};
const addSchedule = () => {
if (newSchedule.name && newSchedule.time && newSchedule.days && newSchedule.days.length > 0) {
setSchedules([...schedules, {
...newSchedule as ScheduleItem,
id: Date.now().toString()
}]);
setNewSchedule({
name: '',
time: '08:00',
days: [],
duration: 10,
enabled: true
});
setIsAdding(false);
}
};
const deleteSchedule = (id: string) => {
setSchedules(schedules.filter(s => s.id !== id));
};
const toggleSchedule = (id: string) => {
setSchedules(schedules.map(s =>
s.id === id ? { ...s, enabled: !s.enabled } : s
));
};
const saveEdit = (id: string) => {
setEditingId(null);
};
return (
<>
<PageHeader 
     title="Watering Schedule" 
     subtitle="Manage automated watering times and intervals" 
   />
  <div className="px-6 pb-6">
    <div className="max-w-5xl mx-auto">
      {/* Add New Schedule Button */}
      <div className="mb-6">
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg flex items-center space-x-2 transition-colors shadow-md"
        >
          <Plus className="w-5 h-5" />
          <span>Add New Schedule</span>
        </button>
      </div>

      {/* Add New Schedule Form */}
      {isAdding && (
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6 border-2 border-emerald-200">
          <h3 className="text-xl font-light text-emerald-900 mb-4">New Watering Schedule</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Schedule Name</label>
              <input
                type="text"
                value={newSchedule.name}
                onChange={(e) => setNewSchedule({...newSchedule, name: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                placeholder="e.g., Morning Watering"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Time</label>
                <input
                  type="time"
                  value={newSchedule.time}
                  onChange={(e) => setNewSchedule({...newSchedule, time: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Duration (minutes)</label>
                <input
                  type="number"
                  value={newSchedule.duration}
                  onChange={(e) => setNewSchedule({...newSchedule, duration: parseInt(e.target.value)})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  min="1"
                  max="60"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Repeat on</label>
              <div className="flex flex-wrap gap-2">
                {weekDays.map(day => (
                  <button
                    key={day}
                    onClick={() => setNewSchedule({
                      ...newSchedule, 
                      days: toggleDay(day, newSchedule)
                    })}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      newSchedule.days?.includes(day)
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex space-x-3 pt-2">
              <button
                onClick={addSchedule}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-lg transition-colors"
              >
                Save Schedule
              </button>
              <button
                onClick={() => setIsAdding(false)}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Existing Schedules */}
      <div className="space-y-4">
        {schedules.map(schedule => (
          <div
            key={schedule.id}
            className={`bg-white rounded-xl shadow-md p-6 transition-all ${
              schedule.enabled ? 'border-l-4 border-emerald-500' : 'opacity-60 border-l-4 border-gray-300'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-3">
                  <h3 className="text-xl font-medium text-gray-800">{schedule.name}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    schedule.enabled 
                      ? 'bg-emerald-100 text-emerald-700' 
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {schedule.enabled ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="flex items-center space-x-2 text-gray-600">
                    <Clock className="w-5 h-5 text-emerald-600" />
                    <span className="font-medium">{schedule.time}</span>
                  </div>

                  <div className="flex items-center space-x-2 text-gray-600">
                    <Droplets className="w-5 h-5 text-blue-600" />
                    <span>{schedule.duration} minutes</span>
                  </div>

                  <div className="flex items-center space-x-2 text-gray-600">
                    <Calendar className="w-5 h-5 text-purple-600" />
                    <span>{schedule.days.join(', ')}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2 ml-4">
                <button
                  onClick={() => toggleSchedule(schedule.id)}
                  className={`p-2 rounded-lg transition-colors ${
                    schedule.enabled
                      ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  title={schedule.enabled ? 'Disable' : 'Enable'}
                >
                  <Droplets className="w-5 h-5" />
                </button>

                <button
                  onClick={() => setEditingId(schedule.id)}
                  className="p-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                  title="Edit"
                >
                  <Edit2 className="w-5 h-5" />
                </button>

                <button
                  onClick={() => deleteSchedule(schedule.id)}
                  className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                  title="Delete"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {schedules.length === 0 && !isAdding && (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-600 mb-2">No schedules yet</h3>
          <p className="text-gray-500 mb-6">Create your first watering schedule to get started</p>
          <button
            onClick={() => setIsAdding(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg inline-flex items-center space-x-2 transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>Add Schedule</span>
          </button>
        </div>
      )}
    </div>
  </div>
</>
);
};
export default Schedule;