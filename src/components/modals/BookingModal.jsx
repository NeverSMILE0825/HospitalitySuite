import React, { useState, useEffect } from 'react';
import { format, differenceInDays } from 'date-fns';
import { Calendar, User, BedDouble, CreditCard, X, Mail, Phone } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function BookingModal({ 
  open, 
  onOpenChange, 
  booking, 
  guests = [], 
  rooms = [],
  onSave 
}) {
  const [formData, setFormData] = useState({
    guest_id: '',
    guest_name: '',
    guest_email: '',
    room_id: '',
    room_number: '',
    room_type: '',
    check_in_date: '',
    check_out_date: '',
    num_guests: 1,
    rate_per_night: 0,
    special_requests: '',
    source: 'direct',
    booking_status: 'confirmed',
    payment_status: 'pending',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (booking) {
      setFormData({
        ...booking,
        check_in_date: booking.check_in_date?.split('T')[0] || '',
        check_out_date: booking.check_out_date?.split('T')[0] || '',
      });
    } else {
      setFormData({
        guest_id: '',
        guest_name: '',
        guest_email: '',
        room_id: '',
        room_number: '',
        room_type: '',
        check_in_date: '',
        check_out_date: '',
        num_guests: 1,
        rate_per_night: 0,
        special_requests: '',
        source: 'direct',
        booking_status: 'confirmed',
        payment_status: 'pending',
      });
    }
  }, [booking, open]);

  const handleGuestChange = (guestId) => {
    const guest = guests.find(g => g.id === guestId);
    if (guest) {
      setFormData(prev => ({
        ...prev,
        guest_id: guestId,
        guest_name: `${guest.first_name} ${guest.last_name}`,
        guest_email: guest.email,
      }));
    }
  };

  const handleRoomChange = (roomId) => {
    const room = rooms.find(r => r.id === roomId);
    if (room) {
      setFormData(prev => ({
        ...prev,
        room_id: roomId,
        room_number: room.room_number,
        room_type: room.room_type,
        rate_per_night: room.base_rate,
      }));
    }
  };

  const calculateTotal = () => {
    if (!formData.check_in_date || !formData.check_out_date || !formData.rate_per_night) return 0;
    const nights = differenceInDays(new Date(formData.check_out_date), new Date(formData.check_in_date));
    const subtotal = nights * formData.rate_per_night;
    const taxes = subtotal * 0.12;
    return { nights, subtotal, taxes, total: subtotal + taxes };
  };

  const totals = calculateTotal();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const bookingData = {
      ...formData,
      booking_number: formData.booking_number || `BK${Date.now().toString().slice(-8)}`,
      num_nights: totals.nights || 0,
      subtotal: totals.subtotal || 0,
      taxes: totals.taxes || 0,
      total_amount: totals.total || 0,
    };

    await onSave(bookingData);
    setLoading(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-amber-500" />
            {booking ? 'Edit Booking' : 'New Booking'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          {/* Guest Selection */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <User className="w-4 h-4" />
              Guest Information
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Select Guest</Label>
                <Select value={formData.guest_id} onValueChange={handleGuestChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a guest" />
                  </SelectTrigger>
                  <SelectContent>
                    {guests.map(guest => (
                      <SelectItem key={guest.id} value={guest.id}>
                        {guest.first_name} {guest.last_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Number of Guests</Label>
                <Input 
                  type="number" 
                  min="1"
                  value={formData.num_guests}
                  onChange={e => setFormData({...formData, num_guests: parseInt(e.target.value)})}
                />
              </div>
            </div>
          </div>

          {/* Room Selection */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <BedDouble className="w-4 h-4" />
              Room Details
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Select Room</Label>
                <Select value={formData.room_id} onValueChange={handleRoomChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a room" />
                  </SelectTrigger>
                  <SelectContent>
                    {rooms.filter(r => r.status === 'available' || r.id === formData.room_id).map(room => (
                      <SelectItem key={room.id} value={room.id}>
                        #{room.room_number} - {room.room_type} (${room.base_rate}/night)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Booking Source</Label>
                <Select value={formData.source} onValueChange={v => setFormData({...formData, source: v})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="direct">Direct</SelectItem>
                    <SelectItem value="booking_com">Booking.com</SelectItem>
                    <SelectItem value="airbnb">Airbnb</SelectItem>
                    <SelectItem value="expedia">Expedia</SelectItem>
                    <SelectItem value="phone">Phone</SelectItem>
                    <SelectItem value="walk_in">Walk-in</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Check-in Date</Label>
              <Input 
                type="date"
                value={formData.check_in_date}
                onChange={e => setFormData({...formData, check_in_date: e.target.value})}
                required
              />
            </div>
            <div>
              <Label>Check-out Date</Label>
              <Input 
                type="date"
                value={formData.check_out_date}
                onChange={e => setFormData({...formData, check_out_date: e.target.value})}
                required
              />
            </div>
          </div>

          {/* Special Requests */}
          <div>
            <Label>Special Requests</Label>
            <Textarea 
              value={formData.special_requests || ''}
              onChange={e => setFormData({...formData, special_requests: e.target.value})}
              placeholder="Any special requirements..."
              rows={3}
            />
          </div>

          {/* Pricing Summary */}
          {totals.total > 0 && (
            <div className="bg-slate-50 rounded-xl p-4 space-y-2">
              <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <CreditCard className="w-4 h-4" />
                Pricing Summary
              </h3>
              <div className="text-sm space-y-1">
                <div className="flex justify-between text-slate-600">
                  <span>${formData.rate_per_night} × {totals.nights} nights</span>
                  <span>${totals.subtotal?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Taxes (12%)</span>
                  <span>${totals.taxes?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-semibold text-slate-900 pt-2 border-t">
                  <span>Total</span>
                  <span>${totals.total?.toFixed(2)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Status (for editing) */}
          {booking && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Booking Status</Label>
                <Select value={formData.booking_status} onValueChange={v => setFormData({...formData, booking_status: v})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="checked_in">Checked In</SelectItem>
                    <SelectItem value="checked_out">Checked Out</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                    <SelectItem value="no_show">No Show</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Payment Status</Label>
                <Select value={formData.payment_status} onValueChange={v => setFormData({...formData, payment_status: v})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="partial">Partial</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="refunded">Refunded</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1 bg-amber-500 hover:bg-amber-600">
              {loading ? 'Saving...' : (booking ? 'Update Booking' : 'Create Booking')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}