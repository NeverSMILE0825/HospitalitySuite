import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format, subDays, startOfMonth, endOfMonth, eachDayOfInterval, parseISO, subMonths } from 'date-fns';
import { 
  BarChart3, TrendingUp, TrendingDown, Calendar, DollarSign,
  BedDouble, Users, CreditCard, Download, ArrowUpRight
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { cn } from "@/lib/utils";

const COLORS = ['#f59e0b', '#3b82f6', '#10b981', '#8b5cf6', '#ef4444', '#06b6d4'];

export default function Analytics() {
  const [period, setPeriod] = useState('30');

  const { data: bookings = [] } = useQuery({
    queryKey: ['bookings'],
    queryFn: () => base44.entities.Booking.list('-created_date'),
  });

  const { data: payments = [] } = useQuery({
    queryKey: ['payments'],
    queryFn: () => base44.entities.Payment.list('-created_date'),
  });

  const { data: rooms = [] } = useQuery({
    queryKey: ['rooms'],
    queryFn: () => base44.entities.Room.list(),
  });

  const { data: guests = [] } = useQuery({
    queryKey: ['guests'],
    queryFn: () => base44.entities.Guest.list(),
  });

  // Date range
  const today = new Date();
  const startDate = subDays(today, parseInt(period));

  // Filter data by period
  const periodBookings = bookings.filter(b => 
    b.created_date && parseISO(b.created_date) >= startDate
  );

  const periodPayments = payments.filter(p => 
    p.created_date && parseISO(p.created_date) >= startDate && p.status === 'completed'
  );

  // Calculate metrics
  const totalRevenue = periodPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const totalBookings = periodBookings.length;
  const avgBookingValue = totalBookings > 0 ? totalRevenue / totalBookings : 0;
  const occupancyRate = rooms.length > 0 
    ? Math.round((rooms.filter(r => r.status === 'occupied').length / rooms.length) * 100) 
    : 0;

  // Previous period comparison
  const prevStartDate = subDays(startDate, parseInt(period));
  const prevBookings = bookings.filter(b => 
    b.created_date && parseISO(b.created_date) >= prevStartDate && parseISO(b.created_date) < startDate
  );
  const prevPayments = payments.filter(p => 
    p.created_date && parseISO(p.created_date) >= prevStartDate && parseISO(p.created_date) < startDate && p.status === 'completed'
  );
  const prevRevenue = prevPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const revenueChange = prevRevenue > 0 ? ((totalRevenue - prevRevenue) / prevRevenue) * 100 : 0;
  const bookingsChange = prevBookings.length > 0 ? ((totalBookings - prevBookings.length) / prevBookings.length) * 100 : 0;

  // Revenue over time
  const revenueByDay = eachDayOfInterval({ start: startDate, end: today }).map(day => {
    const dayStr = format(day, 'yyyy-MM-dd');
    const dayRevenue = periodPayments
      .filter(p => p.created_date?.startsWith(dayStr))
      .reduce((sum, p) => sum + (p.amount || 0), 0);
    const dayBookings = periodBookings.filter(b => b.created_date?.startsWith(dayStr)).length;
    
    return {
      date: format(day, 'MMM d'),
      revenue: dayRevenue,
      bookings: dayBookings,
    };
  });

  // Bookings by source
  const bookingsBySource = periodBookings.reduce((acc, b) => {
    const source = b.source || 'direct';
    acc[source] = (acc[source] || 0) + 1;
    return acc;
  }, {});

  const sourceData = Object.entries(bookingsBySource).map(([name, value]) => ({
    name: name.replace('_', '.'),
    value,
  }));

  // Revenue by room type
  const revenueByRoomType = periodBookings.reduce((acc, b) => {
    const type = b.room_type || 'standard';
    acc[type] = (acc[type] || 0) + (b.total_amount || 0);
    return acc;
  }, {});

  const roomTypeData = Object.entries(revenueByRoomType).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    revenue: value,
  }));

  // Top guests by spending
  const topGuests = [...guests]
    .sort((a, b) => (b.total_spent || 0) - (a.total_spent || 0))
    .slice(0, 5);

  // KPIs
  const avgDailyRate = totalBookings > 0 
    ? bookings.reduce((sum, b) => sum + (b.rate_per_night || 0), 0) / totalBookings 
    : 0;
  
  const revPAR = rooms.length > 0 ? (totalRevenue / parseInt(period)) / rooms.length : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Analytics</h1>
          <p className="text-slate-500 mt-1">Performance insights and metrics</p>
        </div>
        <div className="flex gap-3">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
              <SelectItem value="365">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Main Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard 
          title="Total Revenue"
          value={`$${totalRevenue.toLocaleString()}`}
          change={revenueChange}
          icon={DollarSign}
          iconColor="bg-emerald-100 text-emerald-600"
        />
        <MetricCard 
          title="Total Bookings"
          value={totalBookings}
          change={bookingsChange}
          icon={Calendar}
          iconColor="bg-blue-100 text-blue-600"
        />
        <MetricCard 
          title="Avg. Booking Value"
          value={`$${Math.round(avgBookingValue).toLocaleString()}`}
          icon={CreditCard}
          iconColor="bg-purple-100 text-purple-600"
        />
        <MetricCard 
          title="Occupancy Rate"
          value={`${occupancyRate}%`}
          icon={BedDouble}
          iconColor="bg-amber-100 text-amber-600"
        />
      </div>

      {/* Revenue Chart */}
      <div className="bg-white rounded-2xl p-6 border border-slate-100">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-semibold text-slate-900">Revenue Over Time</h2>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-amber-500" />
              <span className="text-slate-600">Revenue</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500" />
              <span className="text-slate-600">Bookings</span>
            </div>
          </div>
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={revenueByDay}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis 
                dataKey="date" 
                tick={{ fill: '#64748b', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis 
                yAxisId="left"
                tick={{ fill: '#64748b', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(value) => `$${value}`}
              />
              <YAxis 
                yAxisId="right"
                orientation="right"
                tick={{ fill: '#64748b', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }}
              />
              <Area 
                yAxisId="left"
                type="monotone" 
                dataKey="revenue" 
                stroke="#f59e0b" 
                strokeWidth={2}
                fill="url(#colorRevenue)" 
              />
              <Line 
                yAxisId="right"
                type="monotone" 
                dataKey="bookings" 
                stroke="#3b82f6" 
                strokeWidth={2}
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Bookings by Source */}
        <div className="bg-white rounded-2xl p-6 border border-slate-100">
          <h2 className="font-semibold text-slate-900 mb-6">Bookings by Source</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sourceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {sourceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-4 mt-4">
            {sourceData.map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <span className="text-sm text-slate-600 capitalize">{entry.name}</span>
                <span className="text-sm font-medium text-slate-900">{entry.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Revenue by Room Type */}
        <div className="bg-white rounded-2xl p-6 border border-slate-100">
          <h2 className="font-semibold text-slate-900 mb-6">Revenue by Room Type</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={roomTypeData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis 
                  type="number"
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) => `$${value}`}
                />
                <YAxis 
                  type="category"
                  dataKey="name"
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  width={80}
                />
                <Tooltip 
                  formatter={(value) => `$${value.toLocaleString()}`}
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px'
                  }}
                />
                <Bar dataKey="revenue" fill="#f59e0b" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* KPIs */}
        <div className="bg-white rounded-2xl p-6 border border-slate-100">
          <h2 className="font-semibold text-slate-900 mb-6">Key Performance Indicators</h2>
          <div className="space-y-4">
            <KPIItem 
              label="Average Daily Rate (ADR)"
              value={`$${Math.round(avgDailyRate)}`}
              description="Average revenue per occupied room"
            />
            <KPIItem 
              label="RevPAR"
              value={`$${Math.round(revPAR)}`}
              description="Revenue per available room"
            />
            <KPIItem 
              label="Total Guests"
              value={guests.length}
              description="Registered guests in system"
            />
            <KPIItem 
              label="Total Rooms"
              value={rooms.length}
              description="Available inventory"
            />
          </div>
        </div>

        {/* Top Guests */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-100">
          <h2 className="font-semibold text-slate-900 mb-6">Top Guests by Spending</h2>
          <div className="space-y-4">
            {topGuests.map((guest, i) => (
              <div key={guest.id} className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-sm font-medium">
                  {i + 1}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-900">{guest.first_name} {guest.last_name}</p>
                  <p className="text-sm text-slate-500">{guest.total_stays || 0} stays</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-slate-900">${(guest.total_spent || 0).toLocaleString()}</p>
                  <p className="text-xs text-slate-500 capitalize">{guest.loyalty_tier}</p>
                </div>
              </div>
            ))}
            {topGuests.length === 0 && (
              <p className="text-center text-slate-500 py-8">No guest data available</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, change, icon: Icon, iconColor }) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-100">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="text-3xl font-bold text-slate-900 mt-2">{value}</p>
          {change !== undefined && (
            <p className={cn(
              "text-sm mt-2 flex items-center gap-1",
              change >= 0 ? "text-emerald-600" : "text-red-500"
            )}>
              {change >= 0 ? (
                <TrendingUp className="w-4 h-4" />
              ) : (
                <TrendingDown className="w-4 h-4" />
              )}
              {Math.abs(change).toFixed(1)}% from previous
            </p>
          )}
        </div>
        {Icon && (
          <div className={cn("p-3 rounded-xl", iconColor)}>
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>
    </div>
  );
}

function KPIItem({ label, value, description }) {
  return (
    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
      <div>
        <p className="text-sm font-medium text-slate-700">{label}</p>
        <p className="text-xs text-slate-500">{description}</p>
      </div>
      <p className="text-xl font-bold text-slate-900">{value}</p>
    </div>
  );
}