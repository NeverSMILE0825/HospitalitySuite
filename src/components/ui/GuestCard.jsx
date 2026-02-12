import React from 'react';
import { Mail, Phone, MapPin, Star, Award } from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const tierColors = {
  bronze: 'bg-orange-100 text-orange-700 border-orange-200',
  silver: 'bg-slate-100 text-slate-700 border-slate-200',
  gold: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  platinum: 'bg-slate-200 text-slate-800 border-slate-300',
  diamond: 'bg-cyan-100 text-cyan-700 border-cyan-200',
};

const statusColors = {
  active: 'bg-emerald-100 text-emerald-700',
  inactive: 'bg-slate-100 text-slate-600',
  vip: 'bg-purple-100 text-purple-700',
  blacklisted: 'bg-red-100 text-red-700',
};

export default function GuestCard({ guest, onClick }) {
  const initials = `${guest.first_name?.[0] || ''}${guest.last_name?.[0] || ''}`.toUpperCase();

  return (
    <div 
      onClick={onClick}
      className="bg-white rounded-2xl border border-slate-100 hover:shadow-lg transition-all cursor-pointer p-5"
    >
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center flex-shrink-0">
          <span className="text-white font-semibold text-lg">{initials}</span>
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-slate-900 truncate">
              {guest.first_name} {guest.last_name}
            </h3>
            {guest.status === 'vip' && (
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
            )}
          </div>
          
          <div className="flex items-center gap-2 mb-3">
            <Badge className={cn("border text-xs", tierColors[guest.loyalty_tier])}>
              <Award className="w-3 h-3 mr-1" />
              {guest.loyalty_tier}
            </Badge>
            <Badge className={cn("text-xs", statusColors[guest.status])}>
              {guest.status}
            </Badge>
          </div>

          <div className="space-y-1.5 text-sm text-slate-500">
            <div className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5" />
              <span className="truncate">{guest.email}</span>
            </div>
            {guest.phone && (
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5" />
                <span>{guest.phone}</span>
              </div>
            )}
            {guest.city && (
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5" />
                <span>{guest.city}, {guest.country}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-sm">
        <div>
          <span className="text-slate-500">Stays</span>
          <p className="font-semibold text-slate-900">{guest.total_stays || 0}</p>
        </div>
        <div className="text-right">
          <span className="text-slate-500">Total Spent</span>
          <p className="font-semibold text-slate-900">${(guest.total_spent || 0).toLocaleString()}</p>
        </div>
        <div className="text-right">
          <span className="text-slate-500">Points</span>
          <p className="font-semibold text-amber-600">{(guest.loyalty_points || 0).toLocaleString()}</p>
        </div>
      </div>
    </div>
  );
}