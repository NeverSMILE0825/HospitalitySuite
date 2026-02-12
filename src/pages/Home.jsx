import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { 
  Calendar, Users, UserCog, CreditCard, BarChart3, Plug, 
  ArrowRight, BedDouble, Github, Star, CheckCircle2, Sparkles,
  Clock, TrendingUp, Shield, Zap
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { motion } from 'framer-motion';

const features = [
  {
    icon: Calendar,
    title: 'Booking Engine',
    description: 'Real-time availability, dynamic pricing, and multi-channel management.',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    icon: Users,
    title: 'Customer Management',
    description: 'Guest profiles, loyalty programs, and personalized experiences.',
    color: 'from-purple-500 to-pink-500',
  },
  {
    icon: UserCog,
    title: 'Staff Coordination',
    description: 'Scheduling, task management, and real-time communication.',
    color: 'from-amber-500 to-orange-500',
  },
  {
    icon: CreditCard,
    title: 'Payment Processing',
    description: 'Secure payments, multiple methods, and automated invoicing.',
    color: 'from-emerald-500 to-teal-500',
  },
  {
    icon: BarChart3,
    title: 'Analytics Dashboard',
    description: 'Revenue insights, occupancy trends, and performance metrics.',
    color: 'from-red-500 to-rose-500',
  },
  {
    icon: Plug,
    title: 'Integration Hub',
    description: 'Connect with OTAs, payment gateways, and third-party services.',
    color: 'from-indigo-500 to-violet-500',
  },
];

const stats = [
  { label: "Today's Bookings", value: '24', icon: Calendar },
  { label: 'Occupancy Rate', value: '87%', icon: BedDouble },
  { label: 'Revenue Today', value: '$12,450', icon: TrendingUp },
  { label: 'Active Guests', value: '156', icon: Users },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to={createPageUrl('Home')} className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
                <BedDouble className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl text-slate-900">HospitalityOS</span>
            </Link>

            <nav className="hidden md:flex items-center gap-8">
              <Link to={createPageUrl('Dashboard')} className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">Dashboard</Link>
              <Link to={createPageUrl('Bookings')} className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">Bookings</Link>
              <Link to={createPageUrl('Customers')} className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">Customers</Link>
              <Link to={createPageUrl('Staff')} className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">Staff</Link>
              <Link to={createPageUrl('Analytics')} className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">Analytics</Link>
            </nav>

            <div className="flex items-center gap-4">
              <a 
                href="https://github.com/sostenesapollo" 
                target="_blank" 
                rel="noopener noreferrer"
                className="p-2 text-slate-500 hover:text-slate-700 transition-colors"
              >
                <Github className="w-5 h-5" />
              </a>
              <Link to={createPageUrl('Dashboard')}>
                <Button className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-lg shadow-orange-500/25">
                  Get Started
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-50 via-white to-orange-50" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-orange-200/30 rounded-full blur-3xl" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-100 text-amber-700 text-sm font-medium mb-8">
                <Sparkles className="w-4 h-4" />
                Next-Generation Hospitality Platform
              </div>
              
              <h1 className="text-5xl md:text-7xl font-bold text-slate-900 leading-tight mb-6">
                Complete Hospitality
                <span className="block bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent">
                  Management Solution
                </span>
              </h1>
              
              <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto">
                Streamline operations, delight guests, and maximize revenue with our all-in-one platform designed for modern hospitality businesses.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to={createPageUrl('Dashboard')}>
                  <Button size="lg" className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-xl shadow-orange-500/25 px-8 h-14 text-lg">
                    Start Managing
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
                <Link to={createPageUrl('Bookings')}>
                  <Button size="lg" variant="outline" className="h-14 px-8 text-lg border-2">
                    View Bookings
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>

          {/* Hero Image */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mt-16 relative"
          >
            <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-slate-900/10 border border-slate-200">
              <img 
                src="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1400&h=700&fit=crop"
                alt="Luxury Hotel"
                className="w-full h-[400px] md:h-[500px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />
              
              {/* Stats Overlay */}
              <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {stats.map((stat, i) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.4 + i * 0.1 }}
                      className="bg-white/95 backdrop-blur-sm rounded-xl p-4 text-center"
                    >
                      <stat.icon className="w-5 h-5 text-amber-500 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                      <p className="text-xs text-slate-500">{stat.label}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              Everything You Need to Succeed
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Powerful features designed to streamline every aspect of your hospitality business.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="group relative p-6 bg-slate-50 rounded-2xl hover:bg-white hover:shadow-xl transition-all duration-300 border border-transparent hover:border-slate-200"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-slate-900 mb-2">{feature.title}</h3>
                <p className="text-slate-600">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-gradient-to-br from-slate-900 to-slate-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                Built for Modern Hospitality
              </h2>
              <p className="text-lg text-slate-300 mb-8">
                Our platform combines powerful technology with intuitive design to help you deliver exceptional guest experiences while optimizing operations.
              </p>
              <div className="space-y-4">
                {[
                  { icon: Zap, text: 'Real-time updates and instant notifications' },
                  { icon: Shield, text: 'Enterprise-grade security and compliance' },
                  { icon: Clock, text: '24/7 availability with 99.9% uptime' },
                  { icon: TrendingUp, text: 'AI-powered insights and recommendations' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
                      <item.icon className="w-5 h-5 text-amber-400" />
                    </div>
                    <span className="text-slate-200">{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-3xl blur-3xl" />
              <img 
                src="https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&h=500&fit=crop"
                alt="Hotel Reception"
                className="relative rounded-2xl shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            Ready to Transform Your Business?
          </h2>
          <p className="text-lg text-slate-600 mb-8">
            Join thousands of hospitality professionals who trust our platform.
          </p>
          <Link to={createPageUrl('Dashboard')}>
            <Button size="lg" className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-xl shadow-orange-500/25 px-10 h-14 text-lg">
              Get Started Now
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-center gap-6">
            <a 
              href="https://techapollos.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="transition-all hover:scale-105"
            >
              <img 
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698c78f1d614592caacfa3c5/8bd1e3305_logo1.png" 
                alt="Apollo Technology"
                className="h-32 md:h-40 object-contain"
              />
            </a>
            <p className="text-slate-500">
              Made by Apollo Technology © {new Date().getFullYear()}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}