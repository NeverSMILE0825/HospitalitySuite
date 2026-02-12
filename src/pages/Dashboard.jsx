import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { format, isToday, isTomorrow, parseISO } from 'date-fns';
import { 
  Calendar, Users, BedDouble, CreditCard, TrendingUp, 
  ArrowRight, Clock, AlertCircle, CheckCircle2, Star,
  Plus, LogIn, LogOut, Wrench
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import StatCard from '@/components/ui/StatCard';
import BookingCard from '@/components/ui/BookingCard';
import { cn } from "@/lib/utils";

export default function Dashboard() {
  const { data: bookings = [], isLoading: loadingBookings } = useQuery({
    queryKey: ['bookings'],
    queryFn: () => base44.entities.Booking.list('-created_date', 50),
  });

  const { data: rooms = [] } = useQuery({
    queryKey: ['rooms'],
    queryFn: () => base44.entities.Room.list(),
  });

  const { data: guests = [] } = useQuery({
    queryKey: ['guests'],
    queryFn: () => base44.entities.Guest.list(),
  });

  const { data: payments = [] } = useQuery({
    queryKey: ['payments'],
    queryFn: () => base44.entities.Payment.list('-created_date', 30),
  });

  const { data: tasks = [] } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => base44.entities.Task.filter({ status: 'pending' }, '-created_date', 10),
  });

  // Calculate stats
  const today = new Date().toISOString().split('T')[0];
  const todayBookings = bookings.filter(b => b.check_in_date === today);
  const checkedInBookings = bookings.filter(b => b.booking_status === 'checked_in');
  const availableRooms = rooms.filter(r => r.status === 'available');
  const occupancyRate = rooms.length > 0 ? Math.round((checkedInBookings.length / rooms.length) * 100) : 0;
  
  const todayRevenue = payments
    .filter(p => p.created_date?.startsWith(today) && p.status === 'completed')
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  const upcomingArrivals = bookings
    .filter(b => b.booking_status === 'confirmed' && b.check_in_date >= today)
    .sort((a, b) => a.check_in_date?.localeCompare(b.check_in_date))
    .slice(0, 5);

  const upcomingDepartures = bookings
    .filter(b => b.booking_status === 'checked_in')
    .sort((a, b) => a.check_out_date?.localeCompare(b.check_out_date))
    .slice(0, 5);

  const recentBookings = bookings.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 mt-1">Welcome back! Here's what's happening today.</p>
        </div>
        <div className="flex gap-3">
          <Link to={createPageUrl('Bookings')}>
            <Button className="bg-amber-500 hover:bg-amber-600">
              <Plus className="w-4 h-4 mr-2" />
              New Booking
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Today's Bookings"
          value={todayBookings.length}
          icon={Calendar}
          iconColor="bg-blue-100 text-blue-600"
          change="+12% from yesterday"
          changeType="positive"
        />
        <StatCard 
          title="Occupancy Rate"
          value={`${occupancyRate}%`}
          icon={BedDouble}
          iconColor="bg-emerald-100 text-emerald-600"
          change={`${availableRooms.length} rooms available`}
          changeType="neutral"
        />
        <StatCard 
          title="Revenue Today"
          value={`$${todayRevenue.toLocaleString()}`}
          icon={TrendingUp}
          iconColor="bg-amber-100 text-amber-600"
          change="+8% from yesterday"
          changeType="positive"
        />
        <StatCard 
          title="Active Guests"
          value={checkedInBookings.length}
          icon={Users}
          iconColor="bg-purple-100 text-purple-600"
          change={`${guests.length} total guests`}
          changeType="neutral"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Actions */}
          <div className="bg-white rounded-2xl p-6 border border-slate-100">
            <h2 className="font-semibold text-slate-900 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { icon: Plus, label: 'New Booking', color: 'bg-blue-500', page: 'Bookings' },
                { icon: LogIn, label: 'Check In', color: 'bg-emerald-500', page: 'Bookings' },
                { icon: LogOut, label: 'Check Out', color: 'bg-orange-500', page: 'Bookings' },
                { icon: CreditCard, label: 'Payment', color: 'bg-purple-500', page: 'Bookings' },
              ].map((action) => (
                <Link key={action.label} to={createPageUrl(action.page)}>
                  <button className="w-full p-4 rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all text-center group">
                    <div className={`w-10 h-10 rounded-lg ${action.color} flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform`}>
                      <action.icon className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-sm font-medium text-slate-700">{action.label}</span>
                  </button>
                </Link>
              ))}
            </div>
          </div>

          {/* Recent Bookings */}
          <div className="bg-white rounded-2xl p-6 border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-slate-900">Recent Bookings</h2>
              <Link to={createPageUrl('Bookings')} className="text-sm text-amber-600 hover:text-amber-700 flex items-center gap-1">
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            
            {loadingBookings ? (
              <div className="space-y-3">
                {[1,2,3].map(i => (
                  <div key={i} className="h-20 bg-slate-100 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : recentBookings.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-4">
                {recentBookings.map(booking => (
                  <BookingCard key={booking.id} booking={booking} />
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500">
                <Calendar className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                <p>No bookings yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Arrivals & Departures */}
          <div className="bg-white rounded-2xl p-6 border border-slate-100">
            <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-500" />
              Today's Schedule
            </h2>
            
            <div className="space-y-4">
              {/* Arrivals */}
              <div>
                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Arrivals</h3>
                {upcomingArrivals.length > 0 ? (
                  <div className="space-y-2">
                    {upcomingArrivals.slice(0, 3).map(booking => (
                      <div key={booking.id} className="flex items-center gap-3 p-3 bg-emerald-50 rounded-lg">
                        <LogIn className="w-4 h-4 text-emerald-600" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">{booking.guest_name}</p>
                          <p className="text-xs text-slate-500">Room {booking.room_number}</p>
                        </div>
                        <span className="text-xs text-emerald-600 font-medium">
                          {isToday(parseISO(booking.check_in_date)) ? 'Today' : 
                           isTomorrow(parseISO(booking.check_in_date)) ? 'Tomorrow' :
                           format(parseISO(booking.check_in_date), 'MMM d')}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 py-2">No upcoming arrivals</p>
                )}
              </div>

              {/* Departures */}
              <div>
                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Departures</h3>
                {upcomingDepartures.length > 0 ? (
                  <div className="space-y-2">
                    {upcomingDepartures.slice(0, 3).map(booking => (
                      <div key={booking.id} className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg">
                        <LogOut className="w-4 h-4 text-orange-600" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">{booking.guest_name}</p>
                          <p className="text-xs text-slate-500">Room {booking.room_number}</p>
                        </div>
                        <span className="text-xs text-orange-600 font-medium">
                          {isToday(parseISO(booking.check_out_date)) ? 'Today' : 
                           format(parseISO(booking.check_out_date), 'MMM d')}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 py-2">No departures scheduled</p>
                )}
              </div>
            </div>
          </div>

          {/* Pending Tasks */}
          <div className="bg-white rounded-2xl p-6 border border-slate-100">
            <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-500" />
              Pending Tasks
            </h2>
            
            {tasks.length > 0 ? (
              <div className="space-y-2">
                {tasks.slice(0, 5).map(task => (
                  <div key={task.id} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                    <div className={cn(
                      "w-2 h-2 rounded-full mt-1.5",
                      task.priority === 'urgent' && 'bg-red-500',
                      task.priority === 'high' && 'bg-orange-500',
                      task.priority === 'medium' && 'bg-yellow-500',
                      task.priority === 'low' && 'bg-green-500',
                    )} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{task.title}</p>
                      <p className="text-xs text-slate-500">
                        {task.room_number && `Room ${task.room_number} • `}
                        {task.type}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4">
                <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-emerald-500" />
                <p className="text-sm text-slate-500">All caught up!</p>
              </div>
            )}
          </div>

          {/* Room Status */}
          <div className="bg-white rounded-2xl p-6 border border-slate-100">
            <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <BedDouble className="w-5 h-5 text-amber-500" />
              Room Status
            </h2>
            
            <div className="space-y-3">
              {[
                { status: 'available', label: 'Available', color: 'bg-emerald-500' },
                { status: 'occupied', label: 'Occupied', color: 'bg-blue-500' },
                { status: 'cleaning', label: 'Cleaning', color: 'bg-yellow-500' },
                { status: 'maintenance', label: 'Maintenance', color: 'bg-red-500' },
              ].map(item => {
                const count = rooms.filter(r => r.status === item.status).length;
                const percentage = rooms.length > 0 ? (count / rooms.length) * 100 : 0;
                return (
                  <div key={item.status}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-slate-600">{item.label}</span>
                      <span className="font-medium text-slate-900">{count}</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${item.color} rounded-full transition-all`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}