import React from 'react';
import { format } from 'date-fns';
import { Calendar, User, BedDouble, CreditCard } from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const statusColors = {
  confirmed: 'bg-blue-100 text-blue-700 border-blue-200',
  checked_in: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  checked_out: 'bg-slate-100 text-slate-700 border-slate-200',
  cancelled: 'bg-red-100 text-red-700 border-red-200',
  no_show: 'bg-orange-100 text-orange-700 border-orange-200',
};

const paymentColors = {
  pending: 'bg-yellow-100 text-yellow-700',
  partial: 'bg-orange-100 text-orange-700',
  paid: 'bg-emerald-100 text-emerald-700',
  refunded: 'bg-slate-100 text-slate-700',
};

export default function BookingCard({ booking, onClick, compact = false }) {
  if (compact) {
    return (
      <div 
        onClick={onClick}
        className="flex items-center gap-4 p-4 bg-white rounded-xl border border-slate-100 hover:shadow-md transition-all cursor-pointer"
      >
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center">
          <User className="w-5 h-5 text-amber-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-slate-900 truncate">{booking.guest_name}</p>
          <p className="text-sm text-slate-500">Room {booking.room_number}</p>
        </div>
        <Badge className={cn("border", statusColors[booking.booking_status])}>
          {booking.booking_status?.replace('_', ' ')}
        </Badge>
      </div>
    );
  }

  return (
    <div 
      onClick={onClick}
      className="bg-white rounded-2xl border border-slate-100 hover:shadow-lg transition-all cursor-pointer overflow-hidden"
    >
      <div className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-xs text-slate-400 font-medium">#{booking.booking_number}</p>
            <h3 className="font-semibold text-slate-900 mt-1">{booking.guest_name}</h3>
          </div>
          <Badge className={cn("border", statusColors[booking.booking_status])}>
            {booking.booking_status?.replace('_', ' ')}
          </Badge>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-3 text-sm text-slate-600">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span>
              {booking.check_in_date && format(new Date(booking.check_in_date), 'MMM d')} - 
              {booking.check_out_date && format(new Date(booking.check_out_date), 'MMM d, yyyy')}
            </span>
          </div>
          <div className="flex items-center gap-3 text-sm text-slate-600">
            <BedDouble className="w-4 h-4 text-slate-400" />
            <span>Room {booking.room_number} • {booking.room_type}</span>
          </div>
        </div>
      </div>

      <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-slate-400" />
          <span className="font-semibold text-slate-900">${booking.total_amount?.toLocaleString()}</span>
        </div>
        <Badge className={paymentColors[booking.payment_status]}>
          {booking.payment_status}
        </Badge>
      </div>
    </div>
  );
}