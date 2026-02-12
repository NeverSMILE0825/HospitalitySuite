import React, { useState, useEffect } from 'react';
import { BedDouble, X } from 'lucide-react';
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

const AMENITIES = ['WiFi', 'TV', 'Minibar', 'Safe', 'Jacuzzi', 'Balcony', 'Ocean View', 'Room Service', 'Air Conditioning'];

export default function RoomModal({ open, onOpenChange, room, properties = [], onSave }) {
  const [formData, setFormData] = useState({
    property_id: '',
    room_number: '',
    room_type: 'standard',
    floor: 1,
    capacity: 2,
    base_rate: 100,
    status: 'available',
    amenities: [],
    description: '',
    image_url: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (room) {
      setFormData({
        ...room,
        amenities: room.amenities || [],
      });
    } else {
      setFormData({
        property_id: properties[0]?.id || '',
        room_number: '',
        room_type: 'standard',
        floor: 1,
        capacity: 2,
        base_rate: 100,
        status: 'available',
        amenities: [],
        description: '',
        image_url: '',
      });
    }
  }, [room, open, properties]);

  const toggleAmenity = (amenity) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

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
            <BedDouble className="w-5 h-5 text-amber-500" />
            {room ? 'Edit Room' : 'New Room'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          {/* Basic Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Property *</Label>
              <Select value={formData.property_id} onValueChange={v => setFormData({...formData, property_id: v})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select property" />
                </SelectTrigger>
                <SelectContent>
                  {properties.map(prop => (
                    <SelectItem key={prop.id} value={prop.id}>{prop.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Room Number *</Label>
              <Input 
                value={formData.room_number}
                onChange={e => setFormData({...formData, room_number: e.target.value})}
                placeholder="e.g., 101"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label>Room Type *</Label>
              <Select value={formData.room_type} onValueChange={v => setFormData({...formData, room_type: v})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="standard">Standard</SelectItem>
                  <SelectItem value="deluxe">Deluxe</SelectItem>
                  <SelectItem value="suite">Suite</SelectItem>
                  <SelectItem value="penthouse">Penthouse</SelectItem>
                  <SelectItem value="villa">Villa</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Floor</Label>
              <Input 
                type="number"
                min="1"
                value={formData.floor}
                onChange={e => setFormData({...formData, floor: parseInt(e.target.value)})}
              />
            </div>
            <div>
              <Label>Capacity</Label>
              <Input 
                type="number"
                min="1"
                value={formData.capacity}
                onChange={e => setFormData({...formData, capacity: parseInt(e.target.value)})}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Base Rate ($/night) *</Label>
              <Input 
                type="number"
                min="0"
                step="0.01"
                value={formData.base_rate}
                onChange={e => setFormData({...formData, base_rate: parseFloat(e.target.value)})}
                required
              />
            </div>
            <div>
              <Label>Status</Label>
              <Select value={formData.status} onValueChange={v => setFormData({...formData, status: v})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="occupied">Occupied</SelectItem>
                  <SelectItem value="cleaning">Cleaning</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                  <SelectItem value="blocked">Blocked</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Amenities */}
          <div>
            <Label>Amenities</Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {AMENITIES.map(amenity => (
                <button
                  key={amenity}
                  type="button"
                  onClick={() => toggleAmenity(amenity)}
                  className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                    formData.amenities.includes(amenity)
                      ? 'bg-amber-100 text-amber-700 border-2 border-amber-300'
                      : 'bg-slate-100 text-slate-600 border-2 border-transparent hover:bg-slate-200'
                  }`}
                >
                  {amenity}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <Label>Description</Label>
            <Textarea 
              value={formData.description || ''}
              onChange={e => setFormData({...formData, description: e.target.value})}
              placeholder="Room description..."
              rows={3}
            />
          </div>

          {/* Image URL */}
          <div>
            <Label>Image URL</Label>
            <Input 
              value={formData.image_url || ''}
              onChange={e => setFormData({...formData, image_url: e.target.value})}
              placeholder="https://..."
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1 bg-amber-500 hover:bg-amber-600">
              {loading ? 'Saving...' : (room ? 'Update Room' : 'Add Room')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}