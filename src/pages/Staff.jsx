import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format, startOfWeek, addDays, parseISO } from 'date-fns';
import { 
  UserCog, Search, Plus, Filter, Grid, List, Calendar,
  MoreHorizontal, Mail, Phone, ChevronLeft, ChevronRight
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import StaffCard from '@/components/ui/StaffCard';
import { cn } from "@/lib/utils";

const roleColors = {
  manager: 'bg-purple-100 text-purple-700',
  receptionist: 'bg-blue-100 text-blue-700',
  concierge: 'bg-cyan-100 text-cyan-700',
  housekeeper: 'bg-green-100 text-green-700',
  maintenance: 'bg-orange-100 text-orange-700',
  chef: 'bg-red-100 text-red-700',
  waiter: 'bg-yellow-100 text-yellow-700',
  security: 'bg-slate-100 text-slate-700',
};

export default function Staff() {
  const [view, setView] = useState('grid');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [currentWeek, setCurrentWeek] = useState(new Date());

  const queryClient = useQueryClient();

  const { data: staff = [], isLoading } = useQuery({
    queryKey: ['staff'],
    queryFn: () => base44.entities.Staff.list('last_name'),
  });

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => base44.entities.Property.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Staff.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['staff'] }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Staff.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['staff'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Staff.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['staff'] }),
  });

  const filteredStaff = staff.filter(member => {
    const matchesSearch = !search || 
      `${member.first_name} ${member.last_name}`.toLowerCase().includes(search.toLowerCase()) ||
      member.email?.toLowerCase().includes(search.toLowerCase());
    
    const matchesRole = roleFilter === 'all' || member.role === roleFilter;
    const matchesDept = deptFilter === 'all' || member.department === deptFilter;
    
    return matchesSearch && matchesRole && matchesDept;
  });

  // Stats
  const activeStaff = staff.filter(s => s.status === 'active').length;
  const onLeave = staff.filter(s => s.status === 'on_leave').length;
  const departments = [...new Set(staff.map(s => s.department))];

  // Schedule view
  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Staff</h1>
          <p className="text-slate-500 mt-1">{staff.length} team members</p>
        </div>
        <Button 
          onClick={() => { setSelectedStaff(null); setModalOpen(true); }}
          className="bg-amber-500 hover:bg-amber-600"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Staff
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-5 border border-slate-100">
          <p className="text-sm text-slate-500">Total Staff</p>
          <p className="text-3xl font-bold text-slate-900">{staff.length}</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-slate-100">
          <p className="text-sm text-slate-500">Active</p>
          <p className="text-3xl font-bold text-emerald-600">{activeStaff}</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-slate-100">
          <p className="text-sm text-slate-500">On Leave</p>
          <p className="text-3xl font-bold text-yellow-600">{onLeave}</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-slate-100">
          <p className="text-sm text-slate-500">Departments</p>
          <p className="text-3xl font-bold text-blue-600">{departments.length}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Search staff..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            <SelectItem value="manager">Manager</SelectItem>
            <SelectItem value="receptionist">Receptionist</SelectItem>
            <SelectItem value="concierge">Concierge</SelectItem>
            <SelectItem value="housekeeper">Housekeeper</SelectItem>
            <SelectItem value="maintenance">Maintenance</SelectItem>
            <SelectItem value="chef">Chef</SelectItem>
            <SelectItem value="waiter">Waiter</SelectItem>
            <SelectItem value="security">Security</SelectItem>
          </SelectContent>
        </Select>

        <Select value={deptFilter} onValueChange={setDeptFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            <SelectItem value="front_desk">Front Desk</SelectItem>
            <SelectItem value="housekeeping">Housekeeping</SelectItem>
            <SelectItem value="maintenance">Maintenance</SelectItem>
            <SelectItem value="food_beverage">Food & Beverage</SelectItem>
            <SelectItem value="management">Management</SelectItem>
            <SelectItem value="security">Security</SelectItem>
          </SelectContent>
        </Select>

        <div className="flex border rounded-lg overflow-hidden">
          <button
            onClick={() => setView('grid')}
            className={cn(
              "p-2 transition-colors",
              view === 'grid' ? 'bg-amber-100 text-amber-700' : 'bg-white text-slate-500 hover:bg-slate-50'
            )}
          >
            <Grid className="w-5 h-5" />
          </button>
          <button
            onClick={() => setView('schedule')}
            className={cn(
              "p-2 transition-colors",
              view === 'schedule' ? 'bg-amber-100 text-amber-700' : 'bg-white text-slate-500 hover:bg-slate-50'
            )}
          >
            <Calendar className="w-5 h-5" />
          </button>
          <button
            onClick={() => setView('list')}
            className={cn(
              "p-2 transition-colors",
              view === 'list' ? 'bg-amber-100 text-amber-700' : 'bg-white text-slate-500 hover:bg-slate-50'
            )}
          >
            <List className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="h-48 bg-slate-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : view === 'grid' ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStaff.map(member => (
            <StaffCard 
              key={member.id} 
              staff={member}
              onClick={() => { setSelectedStaff(member); setModalOpen(true); }}
            />
          ))}
          {filteredStaff.length === 0 && (
            <div className="col-span-full text-center py-12 text-slate-500">
              <UserCog className="w-12 h-12 mx-auto mb-3 text-slate-300" />
              <p>No staff found</p>
            </div>
          )}
        </div>
      ) : view === 'schedule' ? (
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          {/* Schedule Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <h2 className="font-semibold text-slate-900">
              Week of {format(weekStart, 'MMM d, yyyy')}
            </h2>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="icon"
                onClick={() => setCurrentWeek(addDays(currentWeek, -7))}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setCurrentWeek(new Date())}
              >
                This Week
              </Button>
              <Button 
                variant="outline" 
                size="icon"
                onClick={() => setCurrentWeek(addDays(currentWeek, 7))}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Schedule Grid */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="border-b bg-slate-50">
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 w-48">Staff</th>
                  {weekDays.map((day, i) => (
                    <th key={i} className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-2 py-3">
                      <div>{format(day, 'EEE')}</div>
                      <div className="text-lg font-bold text-slate-900">{format(day, 'd')}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredStaff.map(member => (
                  <tr key={member.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-600 to-slate-800 flex items-center justify-center flex-shrink-0">
                          <span className="text-white text-xs font-medium">
                            {member.first_name?.[0]}{member.last_name?.[0]}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-900">{member.first_name} {member.last_name}</p>
                          <p className="text-xs text-slate-500 capitalize">{member.role}</p>
                        </div>
                      </div>
                    </td>
                    {weekDays.map((day, i) => {
                      const dayName = format(day, 'EEEE').toLowerCase();
                      const shift = member.schedule?.[dayName];
                      return (
                        <td key={i} className="px-2 py-3 text-center">
                          {shift ? (
                            <span className="inline-block px-2 py-1 bg-emerald-100 text-emerald-700 text-xs rounded-lg">
                              {shift}
                            </span>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* List View */
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Staff</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Contact</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Role</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Department</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Status</th>
                <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredStaff.map(member => (
                <tr key={member.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-600 to-slate-800 flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-medium">
                          {member.first_name?.[0]}{member.last_name?.[0]}
                        </span>
                      </div>
                      <p className="font-medium text-slate-900">{member.first_name} {member.last_name}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm text-slate-600">{member.email}</p>
                    <p className="text-xs text-slate-400">{member.phone}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={roleColors[member.role]}>
                      {member.role}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-slate-600 capitalize">{member.department?.replace('_', ' ')}</span>
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={member.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-yellow-100 text-yellow-700'}>
                      {member.status?.replace('_', ' ')}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => { setSelectedStaff(member); setModalOpen(true); }}>
                          Edit Staff
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => deleteMutation.mutate(member.id)}
                          className="text-red-600"
                        >
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Staff Modal */}
      <StaffModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        staff={selectedStaff}
        properties={properties}
        onSave={async (data) => {
          if (selectedStaff) {
            await updateMutation.mutateAsync({ id: selectedStaff.id, data });
          } else {
            await createMutation.mutateAsync(data);
          }
          setModalOpen(false);
        }}
      />
    </div>
  );
}

function StaffModal({ open, onOpenChange, staff, properties = [], onSave }) {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    role: 'receptionist',
    department: 'front_desk',
    property_id: '',
    hire_date: '',
    hourly_rate: 15,
    status: 'active',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (staff) {
      setFormData({
        ...staff,
        hire_date: staff.hire_date?.split('T')[0] || '',
      });
    } else {
      setFormData({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        role: 'receptionist',
        department: 'front_desk',
        property_id: properties[0]?.id || '',
        hire_date: new Date().toISOString().split('T')[0],
        hourly_rate: 15,
        status: 'active',
      });
    }
  }, [staff, open, properties]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await onSave(formData);
    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserCog className="w-5 h-5 text-amber-500" />
            {staff ? 'Edit Staff' : 'New Staff Member'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>First Name *</Label>
              <Input 
                value={formData.first_name}
                onChange={e => setFormData({...formData, first_name: e.target.value})}
                required
              />
            </div>
            <div>
              <Label>Last Name *</Label>
              <Input 
                value={formData.last_name}
                onChange={e => setFormData({...formData, last_name: e.target.value})}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Email *</Label>
              <Input 
                type="email"
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
                required
              />
            </div>
            <div>
              <Label>Phone</Label>
              <Input 
                value={formData.phone || ''}
                onChange={e => setFormData({...formData, phone: e.target.value})}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Role *</Label>
              <Select value={formData.role} onValueChange={v => setFormData({...formData, role: v})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="manager">Manager</SelectItem>
                  <SelectItem value="receptionist">Receptionist</SelectItem>
                  <SelectItem value="concierge">Concierge</SelectItem>
                  <SelectItem value="housekeeper">Housekeeper</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                  <SelectItem value="chef">Chef</SelectItem>
                  <SelectItem value="waiter">Waiter</SelectItem>
                  <SelectItem value="security">Security</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Department *</Label>
              <Select value={formData.department} onValueChange={v => setFormData({...formData, department: v})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="front_desk">Front Desk</SelectItem>
                  <SelectItem value="housekeeping">Housekeeping</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                  <SelectItem value="food_beverage">Food & Beverage</SelectItem>
                  <SelectItem value="management">Management</SelectItem>
                  <SelectItem value="security">Security</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label>Hire Date</Label>
              <Input 
                type="date"
                value={formData.hire_date || ''}
                onChange={e => setFormData({...formData, hire_date: e.target.value})}
              />
            </div>
            <div>
              <Label>Hourly Rate ($)</Label>
              <Input 
                type="number"
                min="0"
                step="0.01"
                value={formData.hourly_rate || ''}
                onChange={e => setFormData({...formData, hourly_rate: parseFloat(e.target.value)})}
              />
            </div>
            <div>
              <Label>Status</Label>
              <Select value={formData.status} onValueChange={v => setFormData({...formData, status: v})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="on_leave">On Leave</SelectItem>
                  <SelectItem value="terminated">Terminated</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1 bg-amber-500 hover:bg-amber-600">
              {loading ? 'Saving...' : (staff ? 'Update Staff' : 'Add Staff')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}