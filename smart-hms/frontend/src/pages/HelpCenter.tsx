/**
 * Help Center Page
 * =================
 * Comprehensive help & support section for the hospital dashboard.
 * Contains: search, category cards, FAQ accordion, quick guides, and contact support form.
 *
 * This module is self-contained and can be removed without affecting other parts of the system.
 */

import { useState, useMemo } from 'react';
import {
  Search,
  Users,
  CalendarDays,
  FlaskConical,
  CreditCard,
  BedDouble,
  Settings,
  Rocket,
  ChevronDown,
  ChevronRight,
  Mail,
  Phone,
  Send,
  BookOpen,
  HelpCircle,
  CheckCircle2,
  MessageSquare,
  ArrowRight,
  Lightbulb,
  ShieldCheck,
} from 'lucide-react';

// ── Help Categories Data ──
const HELP_CATEGORIES = [
  {
    id: 'getting-started',
    icon: Rocket,
    title: 'Getting Started',
    description: 'Learn the basics of navigating and using the hospital management system.',
    color: 'from-blue-500 to-blue-600',
    shadowColor: 'shadow-blue-500/20',
    articles: [
      'How to log in to the system',
      'Understanding the dashboard overview',
      'Navigating the sidebar menu',
      'Setting up your profile',
    ],
  },
  {
    id: 'patient-management',
    icon: Users,
    title: 'Patient Management',
    description: 'Add, edit, and manage patient records efficiently.',
    color: 'from-emerald-500 to-emerald-600',
    shadowColor: 'shadow-emerald-500/20',
    articles: [
      'How to add a new patient',
      'Editing patient information',
      'Viewing patient history',
      'Managing patient documents',
    ],
  },
  {
    id: 'appointments',
    icon: CalendarDays,
    title: 'Appointments',
    description: 'Schedule, reschedule, and manage patient appointments.',
    color: 'from-violet-500 to-violet-600',
    shadowColor: 'shadow-violet-500/20',
    articles: [
      'Scheduling a new appointment',
      'Rescheduling an appointment',
      'Cancelling appointments',
      'Viewing the appointment calendar',
    ],
  },
  {
    id: 'laboratory',
    icon: FlaskConical,
    title: 'Laboratory System',
    description: 'Manage lab tests, results, and reports.',
    color: 'from-amber-500 to-amber-600',
    shadowColor: 'shadow-amber-500/20',
    articles: [
      'Ordering lab tests',
      'Viewing lab results',
      'Updating laboratory results',
      'Printing lab reports',
    ],
  },
  {
    id: 'billing',
    icon: CreditCard,
    title: 'Billing & Payments',
    description: 'Handle invoices, payments, and insurance claims.',
    color: 'from-pink-500 to-pink-600',
    shadowColor: 'shadow-pink-500/20',
    articles: [
      'Creating a new invoice',
      'Processing payments',
      'Managing insurance claims',
      'Viewing financial reports',
    ],
  },
  {
    id: 'room-management',
    icon: BedDouble,
    title: 'Room Management',
    description: 'Assign rooms, track availability, and manage discharges.',
    color: 'from-cyan-500 to-cyan-600',
    shadowColor: 'shadow-cyan-500/20',
    articles: [
      'Adding a new room',
      'Assigning a patient to a room',
      'Discharging a patient from a room',
      'Viewing room availability',
    ],
  },
  {
    id: 'technical',
    icon: Settings,
    title: 'Technical Issues',
    description: 'Troubleshoot common technical problems and system errors.',
    color: 'from-slate-500 to-slate-600',
    shadowColor: 'shadow-slate-500/20',
    articles: [
      'Clearing browser cache',
      'Fixing login issues',
      'Resolving slow performance',
      'Contacting IT support',
    ],
  },
];

// ── FAQ Data ──
const FAQ_ITEMS = [
  {
    question: 'How do I add a new patient?',
    answer:
      'Navigate to the Patients page from the sidebar. Click the "Add Patient" button at the top right. Fill in the required fields including National ID, name, gender, date of birth, and phone number. Click "Save" to create the patient record.',
  },
  {
    question: 'How do I assign a room to a patient?',
    answer:
      'Go to the Rooms Management page from the sidebar. Find an available room (shown in green). Click the "Assign" button on the room card. Search for and select the patient, then confirm the assignment. The room status will automatically change to "Occupied".',
  },
  {
    question: 'How can I update laboratory results?',
    answer:
      'Navigate to the Reports section. Find the relevant medical report or create a new one. Enter the lab results in the designated fields. Save the report — the patient and their doctor will be able to view the updated results.',
  },
  {
    question: 'How do I reset my password?',
    answer:
      'Click on your profile avatar in the top-right corner of the dashboard. Select "Settings". Navigate to the "Security" tab. Enter your current password and your new password. Click "Update Password" to save the changes.',
  },
  {
    question: 'How do I schedule a new appointment?',
    answer:
      'Go to the Appointments page. Click "New Appointment". Select the patient, doctor, date, and time. Add a reason for the visit if needed. Click "Schedule" to confirm. Both the patient and doctor will receive a notification.',
  },
  {
    question: 'How do I discharge a patient from a room?',
    answer:
      'Navigate to Rooms Management. Find the occupied room with the patient. Click the "Discharge" button. Choose whether the room should be set to "Cleaning" or "Available" after discharge. Confirm the discharge action.',
  },
  {
    question: 'How do I create a prescription?',
    answer:
      'Go to the Prescriptions page. Click "New Prescription". Select the patient and doctor. Add medications with dosage, frequency, and duration. Optionally link it to an appointment. Click "Save" to create the prescription.',
  },
  {
    question: 'How do I view system analytics?',
    answer:
      'Admin users can access the Dataset Analytics page from the sidebar. This page provides KPIs, monthly trends, condition distribution, and other data insights. Use the filters to narrow down the data range.',
  },
];

// ── Quick Guides Data ──
const QUICK_GUIDES = [
  {
    title: 'Add New Patient',
    icon: Users,
    color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 dark:text-emerald-400',
    steps: [
      'Go to the Patients page',
      'Click "Add Patient"',
      'Fill in the required information',
      'Click Save',
    ],
  },
  {
    title: 'Schedule Appointment',
    icon: CalendarDays,
    color: 'text-violet-600 bg-violet-50 dark:bg-violet-900/20 dark:text-violet-400',
    steps: [
      'Navigate to the Appointments page',
      'Click "New Appointment"',
      'Select patient and doctor',
      'Choose date, time, and reason',
      'Click "Schedule"',
    ],
  },
  {
    title: 'Assign Room to Patient',
    icon: BedDouble,
    color: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-900/20 dark:text-cyan-400',
    steps: [
      'Go to Rooms Management',
      'Find an available room (green)',
      'Click "Assign"',
      'Search and select the patient',
      'Confirm the assignment',
    ],
  },
  {
    title: 'Create a Prescription',
    icon: BookOpen,
    color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/20 dark:text-amber-400',
    steps: [
      'Go to the Prescriptions page',
      'Click "New Prescription"',
      'Select patient and doctor',
      'Add medications with details',
      'Click "Save"',
    ],
  },
  {
    title: 'Generate Report',
    icon: FlaskConical,
    color: 'text-pink-600 bg-pink-50 dark:bg-pink-900/20 dark:text-pink-400',
    steps: [
      'Navigate to the Reports page',
      'Click "New Report"',
      'Select report type (Lab / Radiology / Note)',
      'Fill in the details',
      'Click "Save"',
    ],
  },
  {
    title: 'Manage User Roles',
    icon: ShieldCheck,
    color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20 dark:text-blue-400',
    steps: [
      'Go to the Users page (Admin only)',
      'Find the user to update',
      'Click "Edit"',
      'Change the role (Admin / Doctor / Receptionist)',
      'Save changes',
    ],
  },
];

// ── Main Component ──
export default function HelpCenter() {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [formSubmitted, setFormSubmitted] = useState(false);

  // ── Filter all content based on search ──
  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return HELP_CATEGORIES;
    const q = searchQuery.toLowerCase();
    return HELP_CATEGORIES.filter(
      (cat) =>
        cat.title.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q) ||
        cat.articles.some((a) => a.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const filteredFAQ = useMemo(() => {
    if (!searchQuery.trim()) return FAQ_ITEMS;
    const q = searchQuery.toLowerCase();
    return FAQ_ITEMS.filter(
      (faq) => faq.question.toLowerCase().includes(q) || faq.answer.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const filteredGuides = useMemo(() => {
    if (!searchQuery.trim()) return QUICK_GUIDES;
    const q = searchQuery.toLowerCase();
    return QUICK_GUIDES.filter(
      (g) => g.title.toLowerCase().includes(q) || g.steps.some((s) => s.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a production system, this would send to the backend
    setFormSubmitted(true);
    setTimeout(() => {
      setFormSubmitted(false);
      setContactForm({ name: '', email: '', message: '' });
    }, 4000);
  };

  return (
    <div className="min-h-screen space-y-8 p-4 sm:p-6 lg:p-8">
      {/* ── Page Header ── */}
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 shadow-lg shadow-amber-500/25">
          <HelpCircle className="h-8 w-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">Help Center</h1>
        <p className="mx-auto mt-2 max-w-xl text-gray-500 dark:text-gray-400">
          Find answers, explore guides, and get support for the hospital management system.
        </p>
      </div>

      {/* ── Search Bar ── */}
      <div className="mx-auto max-w-2xl">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search for help, guides, or system features..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-14 w-full rounded-2xl border border-gray-200 bg-white pl-12 pr-4 text-base shadow-sm outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:focus:border-blue-400"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-lg p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700"
            >
              <span className="text-sm font-medium">Clear</span>
            </button>
          )}
        </div>
        {searchQuery && (
          <p className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400">
            Showing results for "<span className="font-medium text-gray-700 dark:text-gray-300">{searchQuery}</span>"
            {' — '}
            {filteredCategories.length + filteredFAQ.length + filteredGuides.length} results found
          </p>
        )}
      </div>

      {/* ── Help Categories ── */}
      {filteredCategories.length > 0 && (
        <section>
          <div className="mb-5 flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-blue-600" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Help Categories</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredCategories.map((cat) => {
              const Icon = cat.icon;
              const isExpanded = expandedCategory === cat.id;
              return (
                <div
                  key={cat.id}
                  className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all hover:shadow-lg dark:border-gray-700 dark:bg-gray-800"
                >
                  <div className="p-5">
                    <div className="mb-3 flex items-start gap-3">
                      <div
                        className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${cat.color} shadow-md ${cat.shadowColor}`}
                      >
                        <Icon className="h-5 w-5 text-white" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold text-gray-900 dark:text-white">{cat.title}</h3>
                        <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{cat.articles.length} articles</p>
                      </div>
                    </div>
                    <p className="mb-4 text-sm leading-relaxed text-gray-500 dark:text-gray-400">{cat.description}</p>
                    <button
                      onClick={() => setExpandedCategory(isExpanded ? null : cat.id)}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-700 transition-all hover:bg-gray-100 dark:bg-gray-700/50 dark:text-gray-300 dark:hover:bg-gray-700"
                    >
                      {isExpanded ? 'Hide Articles' : 'View Articles'}
                      <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                  {/* Expandable article list */}
                  <div
                    className={`overflow-hidden border-t border-gray-100 bg-gray-50/50 transition-all duration-300 dark:border-gray-700 dark:bg-gray-800/50 ${
                      isExpanded ? 'max-h-80 opacity-100' : 'max-h-0 opacity-0'
                    }`}
                  >
                    <ul className="divide-y divide-gray-100 dark:divide-gray-700">
                      {cat.articles.map((article, i) => (
                        <li key={i} className="flex items-center gap-2.5 px-5 py-3 text-sm text-gray-600 transition hover:bg-white dark:text-gray-400 dark:hover:bg-gray-700/30">
                          <ChevronRight className="h-3.5 w-3.5 flex-shrink-0 text-gray-400" />
                          {article}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── Frequently Asked Questions ── */}
      {filteredFAQ.length > 0 && (
        <section>
          <div className="mb-5 flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-violet-600" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Frequently Asked Questions</h2>
          </div>
          <div className="mx-auto max-w-3xl space-y-3">
            {filteredFAQ.map((faq, index) => {
              const isOpen = expandedFAQ === index;
              return (
                <div
                  key={index}
                  className={`overflow-hidden rounded-2xl border transition-all ${
                    isOpen
                      ? 'border-blue-200 bg-white shadow-md dark:border-blue-800 dark:bg-gray-800'
                      : 'border-gray-100 bg-white shadow-sm hover:shadow-md dark:border-gray-700 dark:bg-gray-800'
                  }`}
                >
                  <button
                    onClick={() => setExpandedFAQ(isOpen ? null : index)}
                    className="flex w-full items-center gap-3 px-5 py-4 text-left"
                  >
                    <div
                      className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg transition-colors ${
                        isOpen
                          ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                          : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
                      }`}
                    >
                      <HelpCircle className="h-4 w-4" />
                    </div>
                    <span className={`flex-1 text-sm font-semibold ${isOpen ? 'text-blue-700 dark:text-blue-400' : 'text-gray-800 dark:text-gray-200'}`}>
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 flex-shrink-0 text-gray-400 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-blue-500' : ''
                      }`}
                    />
                  </button>
                  <div
                    className={`overflow-hidden transition-all duration-300 ${
                      isOpen ? 'max-h-60 opacity-100' : 'max-h-0 opacity-0'
                    }`}
                  >
                    <div className="border-t border-gray-100 px-5 pb-5 pt-4 dark:border-gray-700">
                      <p className="pl-11 text-sm leading-relaxed text-gray-600 dark:text-gray-400">{faq.answer}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── Quick Guides ── */}
      {filteredGuides.length > 0 && (
        <section>
          <div className="mb-5 flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-amber-500" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Quick Guides</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredGuides.map((guide, idx) => {
              const Icon = guide.icon;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
                >
                  <div className="mb-4 flex items-center gap-3">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${guide.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-bold text-gray-900 dark:text-white">{guide.title}</h3>
                  </div>
                  <ol className="space-y-2.5">
                    {guide.steps.map((step, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-400">
                        <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-blue-50 text-[10px] font-bold text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                          {i + 1}
                        </span>
                        <span className="leading-5">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── Contact Support ── */}
      <section>
        <div className="mb-5 flex items-center gap-2">
          <Mail className="h-5 w-5 text-pink-500" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Contact Support</h2>
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          {/* Contact Info */}
          <div className="space-y-4 lg:col-span-2">
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <h3 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">Get in Touch</h3>
              <p className="mb-6 text-sm leading-relaxed text-gray-500 dark:text-gray-400">
                Can't find what you're looking for? Our support team is here to help you with any questions or issues.
              </p>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-400">Email</p>
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">support@ivora-hms.com</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-400">Phone</p>
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">+1 (800) 555-0199</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-900/20 dark:text-violet-400">
                    <MessageSquare className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-400">Live Chat</p>
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">Available 24/7</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <h3 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">Send a Support Request</h3>
              {formSubmitted ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-900/20">
                    <CheckCircle2 className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <h4 className="text-lg font-bold text-gray-900 dark:text-white">Message Sent!</h4>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Our support team will get back to you within 24 hours.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
                      <input
                        type="text"
                        required
                        value={contactForm.name}
                        onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                        placeholder="Your full name"
                        className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                      <input
                        type="email"
                        required
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                        placeholder="you@example.com"
                        className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Message</label>
                    <textarea
                      required
                      rows={5}
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      placeholder="Describe your issue or question in detail..."
                      className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-all hover:bg-blue-700 hover:shadow-xl active:scale-[0.98]"
                  >
                    <Send className="h-4 w-4" />
                    Send Message
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
