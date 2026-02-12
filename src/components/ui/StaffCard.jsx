import React from 'react';
import { Mail, Phone, Calendar, Star } from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { format } from 'date-fns';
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

const statusColors = {
  active: 'bg-emerald-100 text-emerald-700',
  on_leave: 'bg-yellow-100 text-yellow-700',
  terminated: 'bg-red-100 text-red-700',
};

export default function StaffCard({ staff, onClick }) {
  const initials = `${staff.first_name?.[0] || ''}${staff.last_name?.[0] || ''}`.toUpperCase();

  return (
    <div 
      onClick={onClick}
      className="bg-white rounded-2xl border border-slate-100 hover:shadow-lg transition-all cursor-pointer p-5"
    >
      <div className="flex items-start gap-4">
        {staff.avatar_url ? (
          <img 
            src={staff.avatar_url} 
            alt={`${staff.first_name} ${staff.last_name}`}
            className="w-14 h-14 rounded-2xl object-cover flex-shrink-0"
          />
        ) : (
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-600 to-slate-800 flex items-center justify-center flex-shrink-0">
            <span className="text-white font-semibold text-lg">{initials}</span>
          </div>
        )}
        
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-slate-900 truncate">
            {staff.first_name} {staff.last_name}
          </h3>
          
          <div className="flex items-center gap-2 mt-2">
            <Badge className={cn("text-xs capitalize", roleColors[staff.role])}>
              {staff.role}
            </Badge>
            <Badge className={cn("text-xs", statusColors[staff.status])}>
              {staff.status?.replace('_', ' ')}
            </Badge>
          </div>

          <div className="mt-3 space-y-1.5 text-sm text-slate-500">
            <div className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5" />
              <span className="truncate">{staff.email}</span>
            </div>
            {staff.phone && (
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5" />
                <span>{staff.phone}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-sm">
        <div className="flex items-center gap-1.5 text-slate-500">
          <Calendar className="w-4 h-4" />
          <span>Since {staff.hire_date && format(new Date(staff.hire_date), 'MMM yyyy')}</span>
        </div>
        {staff.performance_rating && (
          <div className="flex items-center gap-1 text-yellow-600">
            <Star className="w-4 h-4 fill-yellow-400" />
            <span className="font-medium">{staff.performance_rating}</span>
          </div>
        )}
      </div>
    </div>
  );
}