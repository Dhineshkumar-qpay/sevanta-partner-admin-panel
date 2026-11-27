import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import SevantaLogo from '../../components/SevantaLogo';
import Modal from '../../components/Modal';
import { useApp } from '../../context/AppContext';

export default function LoginPage() {
  const { login } = useApp();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email: 'aravind.menon@sevanta.in',
      password: 'Sevanta@2026',
      remember: true,
    },
  });

  const onSubmit = (data) => {
    login(data.email);
    navigate('/dashboard');
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
    if (!resetEmail.trim()) {
      toast.error('Please enter your work email');
      return;
    }
    toast.success(`Password reset link sent to ${resetEmail} (mock)`);
    setForgotOpen(false);
    setResetEmail('');
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-[#EEF2FF] via-[#F4F6FA] to-[#FFF5EE] flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      {/* Subtle ambient brand glows */}
      <div
        className="pointer-events-none absolute -top-28 -left-24 w-80 h-80 rounded-full bg-[#38479F]/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-28 -right-24 w-80 h-80 rounded-full bg-[#F16E1C]/12 blur-3xl"
        aria-hidden="true"
      />

      {/* Centered Login Form Card */}
      <div className="relative z-10 w-full max-w-[440px] bg-white rounded-3xl shadow-[0_24px_60px_-14px_rgba(30,44,109,0.14)] border border-[#E5E8F0] overflow-hidden">
        {/* Top Sevanta Accent Bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#38479F] via-[#5A6CD6] to-[#F16E1C]" />

        <div className="p-8 sm:p-10">
          <div className="flex items-center justify-between gap-3 mb-7">
            <SevantaLogo />
            <div className="w-10 h-10 rounded-xl bg-[#F4F6FA] border border-[#E5E8F0] p-2 shrink-0 flex items-center justify-center">
              <img
                src="/app_logo.png"
                alt="Sevanta"
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          <div className="mb-6">
            <h1 className="text-2xl font-extrabold text-[#15192C] font-display tracking-tight">
              Welcome Back!
            </h1>
            <p className="mt-1 text-sm text-[#64748B]">
              Sign in to your Sevanta Admin Account
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  {...register('email', {
                    required: 'Email address is required',
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: 'Enter a valid email address',
                    },
                  })}
                  placeholder="Enter your email address"
                  className="w-full pl-10 pr-4 py-3 text-sm bg-[#F8FAFC] border border-[#E5E8F0] rounded-xl text-[#15192C] placeholder-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#38479F] focus:ring-2 focus:ring-[#38479F]/10 transition-all"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-[#DC4C4C]">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters',
                    },
                  })}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-10 py-3 text-sm bg-[#F8FAFC] border border-[#E5E8F0] rounded-xl text-[#15192C] placeholder-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#38479F] focus:ring-2 focus:ring-[#38479F]/10 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#15192C] cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-[#DC4C4C]">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-[#64748B] cursor-pointer">
                <input
                  type="checkbox"
                  {...register('remember')}
                  className="rounded border-[#CBD5E1] text-[#38479F] focus:ring-[#38479F]"
                />
                Remember me
              </label>
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="text-xs font-semibold text-[#F16E1C] hover:text-[#D95E12] transition-colors cursor-pointer"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 py-3 px-4 bg-gradient-to-r from-[#F16E1C] to-[#E05D0D] hover:from-[#D95E12] hover:to-[#C6510A] hover:-translate-y-0.5 active:translate-y-0 text-white text-sm font-semibold rounded-xl shadow-[0_10px_24px_-4px_rgba(241,110,28,0.42)] flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              Sign In
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-center text-xs text-[#64748B] pt-6 mt-6 border-t border-[#F1F3F9]">
            <strong className="text-[#15192C]">Sevanta</strong> • Smarter Deliveries. Happier Customers.
          </p>
        </div>
      </div>

      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Admin Password"
        subtitle="We will send a recovery link to your registered Sevanta email."
        size="sm"
      >
        <form onSubmit={handleResetPassword} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#15192C] mb-1.5">
              Work Email Address
            </label>
            <input
              type="email"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="aravind.menon@sevanta.in"
              className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#E5E8F0] rounded-xl focus:outline-none focus:bg-white focus:border-[#38479F]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              className="px-4 py-2 text-sm font-medium text-[#64748B] border border-[#E5E8F0] rounded-xl hover:bg-[#F8FAFC]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold text-white bg-[#F16E1C] rounded-xl hover:bg-[#D95E12]"
            >
              Send Reset Link
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
