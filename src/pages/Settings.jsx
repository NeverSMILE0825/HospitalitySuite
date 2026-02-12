import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { 
  Settings as SettingsIcon, Building2, CreditCard, Bell, Users, 
  Palette, Shield, Database, Save, Plus, Trash2, Mail
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function Settings() {
  const queryClient = useQueryClient();

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => base44.entities.Property.list(),
  });

  const updatePropertyMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Property.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['properties'] }),
  });

  const createPropertyMutation = useMutation({
    mutationFn: (data) => base44.entities.Property.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['properties'] }),
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-slate-500 mt-1">Manage your platform configuration</p>
      </div>

      {/* Settings Tabs */}
      <Tabs defaultValue="property" className="space-y-6">
        <TabsList className="bg-white border p-1 h-auto flex-wrap">
          <TabsTrigger value="property" className="flex items-center gap-2">
            <Building2 className="w-4 h-4" />
            Property
          </TabsTrigger>
          <TabsTrigger value="pricing" className="flex items-center gap-2">
            <CreditCard className="w-4 h-4" />
            Pricing
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="w-4 h-4" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="users" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Users
          </TabsTrigger>
          <TabsTrigger value="branding" className="flex items-center gap-2">
            <Palette className="w-4 h-4" />
            Branding
          </TabsTrigger>
        </TabsList>

        {/* Property Settings */}
        <TabsContent value="property">
          <PropertySettings 
            properties={properties} 
            onSave={(data) => {
              if (data.id) {
                updatePropertyMutation.mutate({ id: data.id, data });
              } else {
                createPropertyMutation.mutate(data);
              }
            }}
          />
        </TabsContent>

        {/* Pricing Settings */}
        <TabsContent value="pricing">
          <PricingSettings />
        </TabsContent>

        {/* Notification Settings */}
        <TabsContent value="notifications">
          <NotificationSettings />
        </TabsContent>

        {/* User Settings */}
        <TabsContent value="users">
          <UserSettings />
        </TabsContent>

        {/* Branding Settings */}
        <TabsContent value="branding">
          <BrandingSettings />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function PropertySettings({ properties, onSave }) {
  const [selectedProperty, setSelectedProperty] = useState(properties[0] || null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'hotel',
    address: '',
    city: '',
    country: '',
    phone: '',
    email: '',
    total_rooms: 0,
    status: 'active',
  });

  useEffect(() => {
    if (selectedProperty) {
      setFormData(selectedProperty);
    }
  }, [selectedProperty]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      {/* Property List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Properties</CardTitle>
          <CardDescription>Select a property to configure</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {properties.map(prop => (
              <button
                key={prop.id}
                onClick={() => setSelectedProperty(prop)}
                className={cn(
                  "w-full text-left p-3 rounded-lg transition-all",
                  selectedProperty?.id === prop.id
                    ? "bg-amber-100 border-2 border-amber-300"
                    : "bg-slate-50 hover:bg-slate-100 border-2 border-transparent"
                )}
              >
                <p className="font-medium text-slate-900">{prop.name}</p>
                <p className="text-xs text-slate-500 capitalize">{prop.type}</p>
              </button>
            ))}
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => {
                setSelectedProperty(null);
                setFormData({
                  name: '',
                  type: 'hotel',
                  address: '',
                  city: '',
                  country: '',
                  phone: '',
                  email: '',
                  total_rooms: 0,
                  status: 'active',
                });
              }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Property
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Property Form */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-lg">
            {selectedProperty ? 'Edit Property' : 'New Property'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Property Name</Label>
                <Input 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  required
                />
              </div>
              <div>
                <Label>Type</Label>
                <Select value={formData.type} onValueChange={v => setFormData({...formData, type: v})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hotel">Hotel</SelectItem>
                    <SelectItem value="restaurant">Restaurant</SelectItem>
                    <SelectItem value="event_venue">Event Venue</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>Address</Label>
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

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Phone</Label>
                <Input 
                  value={formData.phone || ''}
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                />
              </div>
              <div>
                <Label>Email</Label>
                <Input 
                  type="email"
                  value={formData.email || ''}
                  onChange={e => setFormData({...formData, email: e.target.value})}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Total Rooms</Label>
                <Input 
                  type="number"
                  value={formData.total_rooms || 0}
                  onChange={e => setFormData({...formData, total_rooms: parseInt(e.target.value)})}
                />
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
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button type="submit" className="bg-amber-500 hover:bg-amber-600">
              <Save className="w-4 h-4 mr-2" />
              Save Property
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function PricingSettings() {
  const [settings, setSettings] = useState({
    taxRate: 12,
    serviceFee: 5,
    currency: 'USD',
    cancellationPolicy: '24_hours',
  });

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Tax & Fees</CardTitle>
          <CardDescription>Configure tax rates and service fees</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Tax Rate (%)</Label>
            <Input 
              type="number"
              value={settings.taxRate}
              onChange={e => setSettings({...settings, taxRate: parseFloat(e.target.value)})}
            />
          </div>
          <div>
            <Label>Service Fee (%)</Label>
            <Input 
              type="number"
              value={settings.serviceFee}
              onChange={e => setSettings({...settings, serviceFee: parseFloat(e.target.value)})}
            />
          </div>
          <div>
            <Label>Currency</Label>
            <Select value={settings.currency} onValueChange={v => setSettings({...settings, currency: v})}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USD">USD ($)</SelectItem>
                <SelectItem value="EUR">EUR (€)</SelectItem>
                <SelectItem value="GBP">GBP (£)</SelectItem>
                <SelectItem value="BRL">BRL (R$)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Cancellation Policy</CardTitle>
          <CardDescription>Set your cancellation terms</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Free Cancellation Period</Label>
            <Select value={settings.cancellationPolicy} onValueChange={v => setSettings({...settings, cancellationPolicy: v})}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="24_hours">24 hours before</SelectItem>
                <SelectItem value="48_hours">48 hours before</SelectItem>
                <SelectItem value="7_days">7 days before</SelectItem>
                <SelectItem value="non_refundable">Non-refundable</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button className="bg-amber-500 hover:bg-amber-600">
            <Save className="w-4 h-4 mr-2" />
            Save Pricing
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function NotificationSettings() {
  const [notifications, setNotifications] = useState({
    emailBookingConfirmation: true,
    emailCheckInReminder: true,
    emailPaymentReceipt: true,
    smsBookingConfirmation: false,
    smsCheckInReminder: true,
    pushNewBooking: true,
    pushCheckIn: true,
    pushPayment: true,
  });

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Email Notifications</CardTitle>
          <CardDescription>Configure email alerts for guests</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Booking Confirmation</p>
              <p className="text-sm text-slate-500">Send email when booking is confirmed</p>
            </div>
            <Switch 
              checked={notifications.emailBookingConfirmation}
              onCheckedChange={v => setNotifications({...notifications, emailBookingConfirmation: v})}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Check-in Reminder</p>
              <p className="text-sm text-slate-500">Send reminder 24h before check-in</p>
            </div>
            <Switch 
              checked={notifications.emailCheckInReminder}
              onCheckedChange={v => setNotifications({...notifications, emailCheckInReminder: v})}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Payment Receipt</p>
              <p className="text-sm text-slate-500">Send receipt after payment</p>
            </div>
            <Switch 
              checked={notifications.emailPaymentReceipt}
              onCheckedChange={v => setNotifications({...notifications, emailPaymentReceipt: v})}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Staff Notifications</CardTitle>
          <CardDescription>Configure internal notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">New Booking Alert</p>
              <p className="text-sm text-slate-500">Notify when new booking is made</p>
            </div>
            <Switch 
              checked={notifications.pushNewBooking}
              onCheckedChange={v => setNotifications({...notifications, pushNewBooking: v})}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Check-in Alert</p>
              <p className="text-sm text-slate-500">Notify when guest checks in</p>
            </div>
            <Switch 
              checked={notifications.pushCheckIn}
              onCheckedChange={v => setNotifications({...notifications, pushCheckIn: v})}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Payment Alert</p>
              <p className="text-sm text-slate-500">Notify when payment is received</p>
            </div>
            <Switch 
              checked={notifications.pushPayment}
              onCheckedChange={v => setNotifications({...notifications, pushPayment: v})}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function UserSettings() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">User Management</CardTitle>
        <CardDescription>Manage staff accounts and permissions</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center py-12 text-slate-500">
          <Users className="w-12 h-12 mx-auto mb-3 text-slate-300" />
          <p>User management is handled through the staff page.</p>
          <Button variant="outline" className="mt-4">
            Go to Staff
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function BrandingSettings() {
  const [branding, setBranding] = useState({
    primaryColor: '#f59e0b',
    logoUrl: '',
    companyName: 'HospitalityOS',
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Branding</CardTitle>
        <CardDescription>Customize your platform appearance</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label>Company Name</Label>
          <Input 
            value={branding.companyName}
            onChange={e => setBranding({...branding, companyName: e.target.value})}
          />
        </div>
        <div>
          <Label>Primary Color</Label>
          <div className="flex gap-2">
            <Input 
              type="color"
              value={branding.primaryColor}
              onChange={e => setBranding({...branding, primaryColor: e.target.value})}
              className="w-16 h-10 p-1"
            />
            <Input 
              value={branding.primaryColor}
              onChange={e => setBranding({...branding, primaryColor: e.target.value})}
              className="flex-1"
            />
          </div>
        </div>
        <div>
          <Label>Logo URL</Label>
          <Input 
            value={branding.logoUrl}
            onChange={e => setBranding({...branding, logoUrl: e.target.value})}
            placeholder="https://..."
          />
        </div>
        <Button className="bg-amber-500 hover:bg-amber-600">
          <Save className="w-4 h-4 mr-2" />
          Save Branding
        </Button>
      </CardContent>
    </Card>
  );
}