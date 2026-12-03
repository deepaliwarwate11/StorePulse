import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone, Send, CheckCircle2 } from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Textarea from '../../components/common/Textarea';
import Button from '../../components/common/Button';
import { useToast } from '../../context/ToastContext';
import { validateEmail } from '../../utils/validators';

export default function ContactPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    name: '',
    email: '',
    topic: 'General Inquiry',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      next.name = 'Please enter your name.';
    }
    const emailErr = validateEmail(form.email);
    if (emailErr) next.email = emailErr;
    if (!form.message.trim() || form.message.trim().length < 10) {
      next.message = 'Please enter a message of at least 10 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
    if (submitted) setSubmitted(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitted(true);
    setForm({ name: '', email: '', topic: 'General Inquiry', message: '' });
    showToast('Thank you! Your inquiry has been received by the StorePulse team.', 'success');
  };

  return (
    <PublicLayout>
      <section className="relative overflow-hidden py-14 sm:py-20">
        <div
          aria-hidden="true"
          className="animate-float-slow pointer-events-none absolute -left-24 top-0 h-96 w-96 rounded-full opacity-35 blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(166,52,80,0.38) 0%, transparent 70%)',
          }}
        />
        <div
          aria-hidden="true"
          className="animate-float-reverse pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full opacity-30 blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(217,119,6,0.28) 0%, transparent 70%)',
          }}
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-surface/90 px-3.5 py-1 text-xs font-bold text-primary shadow-sm">
              Contact StorePulse
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
              Get in Touch With Our Team
            </h1>
            <p className="mt-3 text-base text-muted">
              Have questions about registering a store, managing your account, or exploring
              StorePulse? Send us a message and we will respond promptly.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Contact Info Cards */}
            <div className="space-y-5 lg:col-span-5">
              <div className="glass-wine rounded-2xl p-6 text-white sm:p-8">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Direct Channels
                </p>
                <h2 className="mt-1.5 text-xl font-bold">StorePulse Support Desk</h2>
                <p className="mt-2 text-sm text-rose-100/85">
                  Reach out for customer support, store onboarding inquiries, or platform
                  assistance.
                </p>

                <div className="mt-6 space-y-4 border-t border-white/15 pt-6 text-sm">
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    <div>
                      <p className="font-semibold text-white">Email Support</p>
                      <p className="text-xs text-rose-100/80">support@storepulse.example</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    <div>
                      <p className="font-semibold text-white">Business Desk</p>
                      <p className="text-xs text-rose-100/80">+1 (512) 555-0194</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    <div>
                      <p className="font-semibold text-white">Headquarters</p>
                      <p className="text-xs text-rose-100/80">
                        100 Corporate Center Drive, Suite 500, Austin, TX 78701
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    <div>
                      <p className="font-semibold text-white">Support Hours</p>
                      <p className="text-xs text-rose-100/80">Monday – Friday, 9:00 AM – 6:00 PM</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass-light rounded-xl p-5 text-sm">
                <p className="font-bold text-navy">Looking to rate a store right away?</p>
                <p className="mt-1 text-xs text-muted">
                  Create a customer account or sign in to start exploring registered stores.
                </p>
                <div className="mt-4 flex gap-3">
                  <Link to="/login">
                    <Button size="sm">Sign In</Button>
                  </Link>
                  <Link to="/register">
                    <Button variant="secondary" size="sm">
                      Register
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            {/* Inquiry Form */}
            <div className="lg:col-span-7">
              <div className="glass-light overflow-hidden rounded-2xl">
                <div className="border-b border-border bg-sand/60 px-6 py-4">
                  <h2 className="text-base font-bold text-navy">Send Us a Message</h2>
                  <p className="mt-0.5 text-xs text-muted">
                    Fill out the form below and our team will follow up by email.
                  </p>
                </div>

                <div className="p-6 sm:p-8">
                  {submitted && (
                    <div
                      className="mb-5 flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-success"
                      role="status"
                    >
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                      <div>
                        <p className="font-bold">Message sent successfully</p>
                        <p className="mt-0.5 text-xs">
                          Thank you for reaching out to StorePulse. We will respond shortly.
                        </p>
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Input
                        name="name"
                        label="Your Name"
                        placeholder="Enter your full name"
                        value={form.name}
                        onChange={handleChange('name')}
                        error={errors.name}
                        required
                      />
                      <Input
                        name="email"
                        type="email"
                        label="Email Address"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={handleChange('email')}
                        error={errors.email}
                        required
                      />
                    </div>

                    <Select
                      name="topic"
                      label="Inquiry Topic"
                      value={form.topic}
                      onChange={handleChange('topic')}
                      options={[
                        { value: 'General Inquiry', label: 'General Inquiry' },
                        { value: 'Store Onboarding', label: 'Store Onboarding Request' },
                        { value: 'Account Support', label: 'Account & Rating Support' },
                        { value: 'Feedback', label: 'Platform Feedback' },
                      ]}
                    />

                    <Textarea
                      name="message"
                      label="Message"
                      placeholder="Tell us how we can help..."
                      rows={5}
                      value={form.message}
                      onChange={handleChange('message')}
                      error={errors.message}
                      required
                    />

                    <div className="pt-2">
                      <Button type="submit" size="lg">
                        <Send className="h-4 w-4" />
                        Send Message
                      </Button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
