import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { 
  Plug, Search, Plus, Settings, CheckCircle, XCircle, AlertCircle,
  CreditCard, Map, MessageSquare, Calculator, Star, Database,
  RefreshCw, ExternalLink, Trash2
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

const integrationCategories = {
  payment: {
    label: 'Payment Gateways',
    icon: CreditCard,
    items: [
      { id: 'stripe', name: 'Stripe', description: 'Accept credit cards, Apple Pay, Google Pay', icon: '💳' },
      { id: 'paypal', name: 'PayPal', description: 'PayPal payments and checkout', icon: '🅿️' },
      { id: 'square', name: 'Square', description: 'POS and online payments', icon: '⬛' },
    ]
  },
  channel: {
    label: 'Channel Managers',
    icon: Database,
    items: [
      { id: 'booking_com', name: 'Booking.com', description: 'Sync availability and rates', icon: '🏨' },
      { id: 'airbnb', name: 'Airbnb', description: 'Manage Airbnb listings', icon: '🏠' },
      { id: 'expedia', name: 'Expedia', description: 'Connect to Expedia network', icon: '✈️' },
    ]
  },
  communication: {
    label: 'Communication',
    icon: MessageSquare,
    items: [
      { id: 'twilio', name: 'Twilio', description: 'SMS and voice notifications', icon: '📱' },
      { id: 'sendgrid', name: 'SendGrid', description: 'Transactional emails', icon: '📧' },
      { id: 'mailchimp', name: 'Mailchimp', description: 'Marketing emails', icon: '🐵' },
    ]
  },
  accounting: {
    label: 'Accounting',
    icon: Calculator,
    items: [
      { id: 'quickbooks', name: 'QuickBooks', description: 'Sync invoices and payments', icon: '📊' },
      { id: 'xero', name: 'Xero', description: 'Cloud accounting integration', icon: '💰' },
    ]
  },
  mapping: {
    label: 'Mapping & Location',
    icon: Map,
    items: [
      { id: 'google_maps', name: 'Google Maps', description: 'Location services and directions', icon: '🗺️' },
    ]
  },
  review: {
    label: 'Reviews',
    icon: Star,
    items: [
      { id: 'tripadvisor', name: 'TripAdvisor', description: 'Review management', icon: '🦉' },
      { id: 'google_reviews', name: 'Google Reviews', description: 'Google Business reviews', icon: '⭐' },
    ]
  },
};

const statusColors = {
  connected: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  disconnected: 'bg-slate-100 text-slate-600 border-slate-200',
  error: 'bg-red-100 text-red-700 border-red-200',
  pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
};

const statusIcons = {
  connected: CheckCircle,
  disconnected: XCircle,
  error: AlertCircle,
  pending: RefreshCw,
};

export default function Integrations() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [configModal, setConfigModal] = useState(null);

  const queryClient = useQueryClient();

  const { data: integrations = [], isLoading } = useQuery({
    queryKey: ['integrations'],
    queryFn: () => base44.entities.Integration.list(),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Integration.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['integrations'] }),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Integration.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['integrations'] }),
  });

  const getIntegrationStatus = (providerId) => {
    const integration = integrations.find(i => i.provider === providerId);
    return integration?.status || 'disconnected';
  };

  const getIntegrationData = (providerId) => {
    return integrations.find(i => i.provider === providerId);
  };

  const handleConnect = async (provider, category) => {
    const existing = getIntegrationData(provider.id);
    if (existing) {
      setConfigModal({ ...provider, category, integration: existing });
    } else {
      await createMutation.mutateAsync({
        name: provider.name,
        type: category,
        provider: provider.id,
        status: 'pending',
        description: provider.description,
      });
      setConfigModal({ ...provider, category });
    }
  };

  const handleDisconnect = async (providerId) => {
    const integration = getIntegrationData(providerId);
    if (integration) {
      await updateMutation.mutateAsync({
        id: integration.id,
        data: { ...integration, status: 'disconnected', api_key: null }
      });
    }
  };

  const connectedCount = integrations.filter(i => i.status === 'connected').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Integrations</h1>
          <p className="text-slate-500 mt-1">{connectedCount} active integrations</p>
        </div>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-5 border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-emerald-100">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{connectedCount}</p>
              <p className="text-sm text-slate-500">Connected</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-yellow-100">
              <RefreshCw className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">
                {integrations.filter(i => i.status === 'pending').length}
              </p>
              <p className="text-sm text-slate-500">Pending</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-red-100">
              <AlertCircle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">
                {integrations.filter(i => i.status === 'error').length}
              </p>
              <p className="text-sm text-slate-500">Errors</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-blue-100">
              <Plug className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">
                {Object.values(integrationCategories).reduce((sum, cat) => sum + cat.items.length, 0)}
              </p>
              <p className="text-sm text-slate-500">Available</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Search integrations..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Integrations by Category */}
      <Tabs defaultValue="all" onValueChange={setSelectedCategory}>
        <TabsList className="bg-slate-100 p-1">
          <TabsTrigger value="all">All</TabsTrigger>
          {Object.entries(integrationCategories).map(([key, cat]) => (
            <TabsTrigger key={key} value={key} className="capitalize">
              {cat.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="all" className="mt-6">
          <div className="space-y-8">
            {Object.entries(integrationCategories).map(([categoryKey, category]) => (
              <div key={categoryKey}>
                <div className="flex items-center gap-2 mb-4">
                  <category.icon className="w-5 h-5 text-amber-500" />
                  <h2 className="font-semibold text-slate-900">{category.label}</h2>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {category.items.map(provider => {
                    const status = getIntegrationStatus(provider.id);
                    const StatusIcon = statusIcons[status];
                    return (
                      <IntegrationCard
                        key={provider.id}
                        provider={provider}
                        status={status}
                        onConnect={() => handleConnect(provider, categoryKey)}
                        onDisconnect={() => handleDisconnect(provider.id)}
                        onConfigure={() => setConfigModal({ ...provider, category: categoryKey, integration: getIntegrationData(provider.id) })}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {Object.entries(integrationCategories).map(([categoryKey, category]) => (
          <TabsContent key={categoryKey} value={categoryKey} className="mt-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {category.items
                .filter(provider => 
                  !search || 
                  provider.name.toLowerCase().includes(search.toLowerCase()) ||
                  provider.description.toLowerCase().includes(search.toLowerCase())
                )
                .map(provider => {
                  const status = getIntegrationStatus(provider.id);
                  return (
                    <IntegrationCard
                      key={provider.id}
                      provider={provider}
                      status={status}
                      onConnect={() => handleConnect(provider, categoryKey)}
                      onDisconnect={() => handleDisconnect(provider.id)}
                      onConfigure={() => setConfigModal({ ...provider, category: categoryKey, integration: getIntegrationData(provider.id) })}
                    />
                  );
                })}
            </div>
          </TabsContent>
        ))}
      </Tabs>

      {/* Configuration Modal */}
      <ConfigurationModal 
        open={!!configModal}
        onOpenChange={() => setConfigModal(null)}
        provider={configModal}
        onSave={async (data) => {
          if (configModal?.integration) {
            await updateMutation.mutateAsync({
              id: configModal.integration.id,
              data: { ...configModal.integration, ...data, status: 'connected' }
            });
          } else {
            const existing = integrations.find(i => i.provider === configModal.id);
            if (existing) {
              await updateMutation.mutateAsync({
                id: existing.id,
                data: { ...existing, ...data, status: 'connected' }
              });
            }
          }
          setConfigModal(null);
        }}
      />
    </div>
  );
}

function IntegrationCard({ provider, status, onConnect, onDisconnect, onConfigure }) {
  const StatusIcon = statusIcons[status];
  const isConnected = status === 'connected';

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5 hover:shadow-lg transition-all">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-2xl">
            {provider.icon}
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">{provider.name}</h3>
            <Badge className={cn("border text-xs", statusColors[status])}>
              <StatusIcon className="w-3 h-3 mr-1" />
              {status}
            </Badge>
          </div>
        </div>
      </div>

      <p className="text-sm text-slate-500 mb-4">{provider.description}</p>

      <div className="flex gap-2">
        {isConnected ? (
          <>
            <Button variant="outline" size="sm" onClick={onConfigure} className="flex-1">
              <Settings className="w-4 h-4 mr-1" />
              Configure
            </Button>
            <Button variant="outline" size="sm" onClick={onDisconnect} className="text-red-600 hover:text-red-700">
              <Trash2 className="w-4 h-4" />
            </Button>
          </>
        ) : (
          <Button onClick={onConnect} size="sm" className="flex-1 bg-amber-500 hover:bg-amber-600">
            <Plus className="w-4 h-4 mr-1" />
            Connect
          </Button>
        )}
      </div>
    </div>
  );
}

function ConfigurationModal({ open, onOpenChange, provider, onSave }) {
  const [apiKey, setApiKey] = useState(provider?.integration?.api_key || '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await onSave({ api_key: apiKey });
    setLoading(false);
  };

  if (!provider) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <span className="text-2xl">{provider.icon}</span>
            Configure {provider.name}
          </DialogTitle>
          <DialogDescription>
            Enter your API credentials to connect {provider.name}.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div>
            <Label>API Key</Label>
            <Input 
              type="password"
              value={apiKey}
              onChange={e => setApiKey(e.target.value)}
              placeholder="Enter your API key..."
              required
            />
            <p className="text-xs text-slate-500 mt-1">
              Find your API key in your {provider.name} dashboard.
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1 bg-amber-500 hover:bg-amber-600">
              {loading ? 'Connecting...' : 'Save & Connect'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}