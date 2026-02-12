import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Award, X } from 'lucide-react';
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

export default function GuestModal({ open, onOpenChange, guest, onSave }) {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: '',
    date_of_birth: '',
    id_type: 'passport',
    id_number: '',
    loyalty_tier: 'bronze',
    status: 'active',
    notes: '',
    preferences: {
      room_type: '',
      floor_preference: '',
      dietary_restrictions: [],
      special_requests: '',
    },
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (guest) {
      setFormData({
        ...guest,
        date_of_birth: guest.date_of_birth?.split('T')[0] || '',
        preferences: guest.preferences || {
          room_type: '',
          floor_preference: '',
          dietary_restrictions: [],
          special_requests: '',
        },
      });
    } else {
      setFormData({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        country: '',
        date_of_birth: '',
        id_type: 'passport',
        id_number: '',
        loyalty_tier: 'bronze',
        status: 'active',
        notes: '',
        preferences: {
          room_type: '',
          floor_preference: '',
          dietary_restrictions: [],
          special_requests: '',
        },
      });
    }
  }, [guest, open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await onSave(formData);
    setLoading(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="w-5 h-5 text-amber-500" />
            {guest ? 'Edit Guest' : 'New Guest'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          {/* Personal Info */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-700">Personal Information</h3>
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
              <div>
                <Label>Date of Birth</Label>
                <Input 
                  type="date"
                  value={formData.date_of_birth || ''}
                  onChange={e => setFormData({...formData, date_of_birth: e.target.value})}
                />
              </div>
            </div>
          </div>

          {/* Address */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Address
            </h3>
            <div>
              <Label>Street Address</Label>
              <Input 
                value={formData.address || ''}
                onChange={e => setFormData({...formData, address: e.target.value})}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>City</Label>
                <Input 
                  value={formData.city || ''}
                  onChange={e => setFormData({...formData, city: e.target.value})}
                />
              </div>
              <div>
                <Label>Country</Label>
                <Input 
                  value={formData.country || ''}
                  onChange={e => setFormData({...formData, country: e.target.value})}
                />
              </div>
            </div>
          </div>

          {/* ID Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-700">Identification</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>ID Type</Label>
                <Select value={formData.id_type} onValueChange={v => setFormData({...formData, id_type: v})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="passport">Passport</SelectItem>
                    <SelectItem value="drivers_license">Driver's License</SelectItem>
                    <SelectItem value="national_id">National ID</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>ID Number</Label>
                <Input 
                  value={formData.id_number || ''}
                  onChange={e => setFormData({...formData, id_number: e.target.value})}
                />
              </div>
            </div>
          </div>

          {/* Loyalty & Status */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <Award className="w-4 h-4" />
              Loyalty & Status
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Loyalty Tier</Label>
                <Select value={formData.loyalty_tier} onValueChange={v => setFormData({...formData, loyalty_tier: v})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bronze">Bronze</SelectItem>
                    <SelectItem value="silver">Silver</SelectItem>
                    <SelectItem value="gold">Gold</SelectItem>
                    <SelectItem value="platinum">Platinum</SelectItem>
                    <SelectItem value="diamond">Diamond</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Status</Label>
                <Select value={formData.status} onValueChange={v => setFormData({...formData, status: v})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="vip">VIP</SelectItem>
                    <SelectItem value="blacklisted">Blacklisted</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <Label>Notes</Label>
            <Textarea 
              value={formData.notes || ''}
              onChange={e => setFormData({...formData, notes: e.target.value})}
              placeholder="Additional notes about this guest..."
              rows={3}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1 bg-amber-500 hover:bg-amber-600">
              {loading ? 'Saving...' : (guest ? 'Update Guest' : 'Add Guest')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}