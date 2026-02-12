import React from 'react';
import { BedDouble, Users, Wifi, Coffee, Bath, Tv } from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const statusColors = {
  available: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  occupied: 'bg-blue-100 text-blue-700 border-blue-200',
  cleaning: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  maintenance: 'bg-red-100 text-red-700 border-red-200',
  blocked: 'bg-slate-100 text-slate-700 border-slate-200',
};

const typeIcons = {
  standard: '🛏️',
  deluxe: '✨',
  suite: '🌟',
  penthouse: '👑',
  villa: '🏡',
};

const amenityIcons = {
  wifi: Wifi,
  minibar: Coffee,
  jacuzzi: Bath,
  tv: Tv,
};

export default function RoomCard({ room, onClick }) {
  return (
    <div 
      onClick={onClick}
      className="bg-white rounded-2xl border border-slate-100 hover:shadow-lg transition-all cursor-pointer overflow-hidden"
    >
      {room.image_url ? (
        <div className="h-40 bg-slate-100 relative overflow-hidden">
          <img 
            src={room.image_url} 
            alt={`Room ${room.room_number}`}
            className="w-full h-full object-cover"
          />
          <div className="absolute top-3 right-3">
            <Badge className={cn("border", statusColors[room.status])}>
              {room.status}
            </Badge>
          </div>
        </div>
      ) : (
        <div className="h-40 bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center relative">
          <BedDouble className="w-12 h-12 text-slate-300" />
          <div className="absolute top-3 right-3">
            <Badge className={cn("border", statusColors[room.status])}>
              {room.status}
            </Badge>
          </div>
        </div>
      )}

      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-2xl font-bold text-slate-900">#{room.room_number}</p>
            <p className="text-sm text-slate-500 capitalize flex items-center gap-1.5">
              <span>{typeIcons[room.room_type]}</span>
              {room.room_type} Room
            </p>
          </div>
          <div className="text-right">
            <p className="text-xl font-bold text-amber-600">${room.base_rate}</p>
            <p className="text-xs text-slate-400">per night</p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm text-slate-500 mb-4">
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4" />
            <span>{room.capacity} guests</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span>Floor {room.floor}</span>
          </div>
        </div>

        {room.amenities && room.amenities.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {room.amenities.slice(0, 4).map((amenity, i) => {
              const Icon = amenityIcons[amenity.toLowerCase()] || Wifi;
              return (
                <div key={i} className="px-2 py-1 bg-slate-50 rounded-md text-xs text-slate-600 flex items-center gap-1">
                  <Icon className="w-3 h-3" />
                  {amenity}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}