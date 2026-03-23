'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Layers,
  MessageSquare,
  MousePointer2,
  Users,
  Zap,
  Shield,
  BarChart3,
} from 'lucide-react';

const features = [
  {
    icon: MousePointer2,
    title: 'Live Cursors',
    description:
      'See your team working in real-time with smooth cursor tracking and presence indicators.',
    color: 'from-brand-500 to-cyan-500',
  },
  {
    icon: Layers,
    title: 'Kanban Boards',
    description:
      'Drag-and-drop task management with customizable columns, priorities, and labels.',
    color: 'from-cyan-500 to-teal-500',
  },
  {
    icon: MessageSquare,
    title: 'Team Chat',
    description:
      'Built-in real-time messaging per board with typing indicators and unread counts.',
    color: 'from-teal-500 to-emerald-500',
  },
  {
    icon: Users,
    title: 'Team Collaboration',
    description:
      'Invite members, assign roles, and collaborate with your team seamlessly.',
    color: 'from-emerald-500 to-brand-500',
  },
];

const stats = [
  { value: '<100ms', label: 'Sync Latency' },
  { value: '50+', label: 'Concurrent Users' },
  { value: '99.9%', label: 'Uptime SLA' },
  { value: '∞', label: 'Boards & Tasks' },
];

function KanbanPreview() {
  const columns = [
    {
      title: 'To Do',
      color: 'bg-surface-600',
      tasks: [
        { title: 'Design system setup', priority: 'HIGH', color: 'border-l-orange-400' },
        { title: 'API documentation', priority: 'MEDIUM', color: 'border-l-yellow-400' },
      ],
    },
    {
      title: 'In Progress',
      color: 'bg-brand-600',
      tasks: [
        { title: 'User authentication', priority: 'URGENT', color: 'border-l-red-400' },
        { title: 'WebSocket integration', priority: 'HIGH', color: 'border-l-orange-400' },
        { title: 'Board permissions', priority: 'MEDIUM', color: 'border-l-yellow-400' },
      ],
    },
    {
      title: 'Done',
      color: 'bg-emerald-600',
      tasks: [
        { title: 'Database schema', priority: 'LOW', color: 'border-l-green-400' },
        { title: 'Project scaffolding', priority: 'LOW', color: 'border-l-green-400' },
      ],
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.3 }}
      className="relative mx-auto max-w-4xl"
    >
      <div className="absolute -inset-4 bg-gradient-to-r from-brand-500/20 via-cyan-500/20 to-teal-500/20 rounded-2xl blur-xl" />
      <div className="relative glass-card p-6 rounded-2xl">
        <div className="flex items-center gap-2 mb-4 pb-4 border-b border-surface-700/50">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/80" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
            <div className="w-3 h-3 rounded-full bg-green-500/80" />
          </div>
          <span className="text-sm text-surface-400 ml-2">SyncBoard — Sprint 24</span>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {columns.map((col, i) => (
            <motion.div
              key={col.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 + i * 0.15 }}
              className="space-y-3"
            >
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${col.color}`} />
                <span className="text-sm font-medium text-surface-300">{col.title}</span>
                <span className="text-xs text-surface-500 ml-auto">{col.tasks.length}</span>
              </div>
              <div className="space-y-2">
                {col.tasks.map((task, j) => (
                  <motion.div
                    key={task.title}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3, delay: 0.7 + i * 0.15 + j * 0.1 }}
                    className={`bg-surface-800/60 border-l-2 ${task.color} rounded-lg p-3 text-sm`}
                  >
                    <p className="text-surface-200 font-medium text-xs">{task.title}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
        {/* Simulated live cursor */}
        <motion.div
          className="absolute pointer-events-none"
          initial={{ x: 200, y: 100, opacity: 0 }}
          animate={{
            x: [200, 350, 400, 300, 200],
            y: [100, 150, 200, 180, 100],
            opacity: [0, 1, 1, 1, 0],
          }}
          transition={{ duration: 5, repeat: Infinity, repeatDelay: 2 }}
        >
          <MousePointer2 className="w-4 h-4 text-cyan-400" />
          <span className="ml-3 -mt-1 px-2 py-0.5 bg-cyan-500 rounded text-[10px] font-medium whitespace-nowrap">
            Sarah
          </span>
        </motion.div>
      </div>
    </motion.div>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-surface-950">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-surface-950/80 backdrop-blur-xl border-b border-surface-800/50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-cyan-500 flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold">SyncBoard</span>
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-surface-400 hover:text-white transition-colors">
              Features
            </a>
            <a href="#stats" className="text-sm text-surface-400 hover:text-white transition-colors">
              Performance
            </a>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/auth/signin"
              className="text-sm text-surface-300 hover:text-white transition-colors px-4 py-2"
            >
              Sign In
            </Link>
            <Link
              href="/auth/signup"
              className="text-sm bg-brand-600 hover:bg-brand-500 text-white px-4 py-2 rounded-lg transition-colors font-medium"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 bg-brand-500/10 border border-brand-500/20 rounded-full px-4 py-1.5 mb-6">
              <Zap className="w-3.5 h-3.5 text-brand-400" />
              <span className="text-sm text-brand-300">Real-time collaboration, reimagined</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
              Build together,{' '}
              <span className="gradient-text">in real-time</span>
            </h1>
            <p className="text-lg md:text-xl text-surface-400 max-w-2xl mx-auto mb-10 text-balance">
              The collaborative workspace where teams plan, track, and ship projects
              with live cursors, Kanban boards, and instant team chat.
            </p>
            <div className="flex items-center justify-center gap-4">
              <Link
                href="/auth/signup"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-brand-600 to-cyan-600 hover:from-brand-500 hover:to-cyan-500 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 shadow-lg shadow-brand-500/25 hover:shadow-brand-500/40"
              >
                Start Free <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="#features"
                className="inline-flex items-center gap-2 glass-card px-6 py-3 rounded-xl text-surface-300 hover:text-white transition-all duration-300"
              >
                Learn More
              </Link>
            </div>
          </motion.div>

          <div className="mt-20">
            <KanbanPreview />
          </div>
        </div>
      </section>

      {/* Stats */}
      <section id="stats" className="py-16 px-6 border-y border-surface-800/50">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              viewport={{ once: true }}
              className="text-center"
            >
              <div className="text-3xl md:text-4xl font-bold gradient-text mb-1">
                {stat.value}
              </div>
              <div className="text-sm text-surface-400">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Everything your team needs
            </h2>
            <p className="text-surface-400 max-w-xl mx-auto">
              Powerful features designed for modern teams that move fast and ship together.
            </p>
          </motion.div>
          <div className="grid md:grid-cols-2 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                viewport={{ once: true }}
                className="glass-card-hover p-8 rounded-2xl group"
              >
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}
                >
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-surface-400 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* More Features Row */}
      <section className="pb-24 px-6">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-6">
          {[
            { icon: Shield, title: 'Secure by Default', desc: 'OAuth 2.0, JWT sessions, role-based access control' },
            { icon: Zap, title: 'Blazing Fast', desc: 'WebSocket-powered sync with <100ms latency' },
            { icon: BarChart3, title: 'Analytics', desc: 'Track team velocity, task completion rates, and more' },
          ].map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              viewport={{ once: true }}
              className="glass-card p-6 rounded-xl text-center"
            >
              <item.icon className="w-8 h-8 text-brand-400 mx-auto mb-3" />
              <h4 className="font-semibold mb-1">{item.title}</h4>
              <p className="text-sm text-surface-400">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="glass-card p-12 rounded-3xl relative overflow-hidden"
          >
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-brand-500/20 rounded-full blur-3xl" />
            <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-cyan-500/20 rounded-full blur-3xl" />
            <div className="relative">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Ready to sync your team?
              </h2>
              <p className="text-surface-400 mb-8 max-w-md mx-auto">
                Join thousands of teams already using SyncBoard to collaborate in real-time.
              </p>
              <Link
                href="/auth/signup"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-brand-600 to-cyan-600 hover:from-brand-500 hover:to-cyan-500 text-white px-8 py-3.5 rounded-xl font-medium transition-all duration-300 shadow-lg shadow-brand-500/25"
              >
                Get Started Free <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-surface-800/50 py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-brand-500 to-cyan-500 flex items-center justify-center">
              <Zap className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm font-semibold">SyncBoard</span>
          </div>
          <p className="text-sm text-surface-500">
            © {new Date().getFullYear()} SyncBoard. Built by Amna Khan.
          </p>
        </div>
      </footer>
    </div>
  );
}
