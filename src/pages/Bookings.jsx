import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format, parseISO, isToday, isTomorrow, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay } from 'date-fns';
import { 
  Calendar, Search, Plus, Filter, Grid, List, 
  ChevronLeft, ChevronRight, MoreHorizontal
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import BookingCard from '@/components/ui/BookingCard';
import BookingModal from '@/components/modals/BookingModal';
import { cn } from "@/lib/utils";

const statusColors = {
  confirmed: 'bg-blue-100 text-blue-700',
  checked_in: 'bg-emerald-100 text-emerald-700',
  checked_out: 'bg-slate-100 text-slate-700',
  cancelled: 'bg-red-100 text-red-700',
  no_show: 'bg-orange-100 text-orange-700',
};

export default function Bookings() {
  const [view, setView] = useState('grid');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [currentWeek, setCurrentWeek] = useState(new Date());

  const queryClient = useQueryClient();

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ['bookings'],
    queryFn: () => base44.entities.Booking.list('-created_date'),
  });

  const { data: guests = [] } = useQuery({
    queryKey: ['guests'],
    queryFn: () => base44.entities.Guest.list(),
  });

  const { data: rooms = [] } = useQuery({
    queryKey: ['rooms'],
    queryFn: () => base44.entities.Room.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Booking.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bookings'] }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Booking.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bookings'] }),
  });

  const handleSave = async (data) => {
    if (selectedBooking) {
      await updateMutation.mutateAsync({ id: selectedBooking.id, data });
    } else {
      await createMutation.mutateAsync(data);
    }
  };

  const handleStatusChange = async (booking, newStatus) => {
    await updateMutation.mutateAsync({ 
      id: booking.id, 
      data: { ...booking, booking_status: newStatus } 
    });
  };

  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = !search || 
      booking.guest_name?.toLowerCase().includes(search.toLowerCase()) ||
      booking.booking_number?.toLowerCase().includes(search.toLowerCase()) ||
      booking.room_number?.toLowerCase().includes(search.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || booking.booking_status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Calendar view data
  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(currentWeek, { weekStartsOn: 1 });
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

  const getBookingsForDay = (day) => {
    const dateStr = format(day, 'yyyy-MM-dd');
    return bookings.filter(b => 
      b.check_in_date <= dateStr && b.check_out_date > dateStr
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Bookings</h1>
          <p className="text-slate-500 mt-1">{bookings.length} total bookings</p>
        </div>
        <Button 
          onClick={() => { setSelectedBooking(null); setModalOpen(true); }}
          className="bg-amber-500 hover:bg-amber-600"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Booking
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Search bookings..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="checked_in">Checked In</SelectItem>
            <SelectItem value="checked_out">Checked Out</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
            <SelectItem value="no_show">No Show</SelectItem>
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
            onClick={() => setView('calendar')}
            className={cn(
              "p-2 transition-colors",
              view === 'calendar' ? 'bg-amber-100 text-amber-700' : 'bg-white text-slate-500 hover:bg-slate-50'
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
          {filteredBookings.map(booking => (
            <BookingCard 
              key={booking.id} 
              booking={booking}
              onClick={() => { setSelectedBooking(booking); setModalOpen(true); }}
            />
          ))}
          {filteredBookings.length === 0 && (
            <div className="col-span-full text-center py-12 text-slate-500">
              <Calendar className="w-12 h-12 mx-auto mb-3 text-slate-300" />
              <p>No bookings found</p>
            </div>
          )}
        </div>
      ) : view === 'calendar' ? (
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          {/* Calendar Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <h2 className="font-semibold text-slate-900">
              {format(weekStart, 'MMM d')} - {format(weekEnd, 'MMM d, yyyy')}
            </h2>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="icon"
                onClick={() => setCurrentWeek(new Date(currentWeek.setDate(currentWeek.getDate() - 7)))}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setCurrentWeek(new Date())}
              >
                Today
              </Button>
              <Button 
                variant="outline" 
                size="icon"
                onClick={() => setCurrentWeek(new Date(currentWeek.setDate(currentWeek.getDate() + 7)))}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 divide-x">
            {weekDays.map((day, i) => (
              <div key={i} className="min-h-[200px]">
                <div className={cn(
                  "p-2 text-center border-b",
                  isToday(day) && "bg-amber-50"
                )}>
                  <p className="text-xs text-slate-500">{format(day, 'EEE')}</p>
                  <p className={cn(
                    "text-lg font-semibold",
                    isToday(day) ? "text-amber-600" : "text-slate-900"
                  )}>
                    {format(day, 'd')}
                  </p>
                </div>
                <div className="p-1 space-y-1">
                  {getBookingsForDay(day).slice(0, 4).map(booking => (
                    <button
                      key={booking.id}
                      onClick={() => { setSelectedBooking(booking); setModalOpen(true); }}
                      className={cn(
                        "w-full text-left px-2 py-1 rounded text-xs truncate",
                        statusColors[booking.booking_status]
                      )}
                    >
                      {booking.guest_name} - {booking.room_number}
                    </button>
                  ))}
                  {getBookingsForDay(day).length > 4 && (
                    <p className="text-xs text-center text-slate-400">
                      +{getBookingsForDay(day).length - 4} more
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* List View */
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Booking</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Guest</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Room</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Dates</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Status</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Total</th>
                <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredBookings.map(booking => (
                <tr key={booking.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <span className="text-sm font-medium text-slate-900">#{booking.booking_number}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-slate-900">{booking.guest_name}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-slate-600">{booking.room_number}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-slate-600">
                      {booking.check_in_date && format(parseISO(booking.check_in_date), 'MMM d')} - 
                      {booking.check_out_date && format(parseISO(booking.check_out_date), 'MMM d')}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={statusColors[booking.booking_status]}>
                      {booking.booking_status?.replace('_', ' ')}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm font-semibold text-slate-900">${booking.total_amount?.toLocaleString()}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => { setSelectedBooking(booking); setModalOpen(true); }}>
                          View Details
                        </DropdownMenuItem>
                        {booking.booking_status === 'confirmed' && (
                          <DropdownMenuItem onClick={() => handleStatusChange(booking, 'checked_in')}>
                            Check In
                          </DropdownMenuItem>
                        )}
                        {booking.booking_status === 'checked_in' && (
                          <DropdownMenuItem onClick={() => handleStatusChange(booking, 'checked_out')}>
                            Check Out
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem 
                          onClick={() => handleStatusChange(booking, 'cancelled')}
                          className="text-red-600"
                        >
                          Cancel
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredBookings.length === 0 && (
            <div className="text-center py-12 text-slate-500">
              <Calendar className="w-12 h-12 mx-auto mb-3 text-slate-300" />
              <p>No bookings found</p>
            </div>
          )}
        </div>
      )}

      {/* Booking Modal */}
      <BookingModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        booking={selectedBooking}
        guests={guests}
        rooms={rooms}
        onSave={handleSave}
      />
    </div>
  );
}