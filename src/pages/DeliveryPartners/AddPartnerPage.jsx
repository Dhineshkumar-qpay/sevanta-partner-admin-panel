import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  User,
  MapPin,
  Bike,
  FileText,
  CheckCircle2,
  Upload,
  Check,
} from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../../layouts/AdminLayout';
import { useApp } from '../../context/AppContext';

const STEPS = [
  { id: 1, title: 'Profile Information', subtitle: 'Personal & contact details', icon: User },
  { id: 2, title: 'Address Information', subtitle: 'Residence & operating zone', icon: MapPin },
  { id: 3, title: 'Vehicle Information', subtitle: 'Fleet vehicle & license', icon: Bike },
  { id: 4, title: 'Document Information', subtitle: 'KYC & verification docs', icon: FileText },
];

const INITIAL_FORM = {
  // 1. Profile Information
  name: '',
  phone: '',
  email: '',
  dob: '',
  gender: 'Male',
  emergencyContact: '',

  // 2. Address Information
  address: '',
  city: 'Bengaluru',
  state: 'Karnataka',
  pincode: '',
  zone: '',

  // 3. Vehicle Information
  vehicleType: 'Two-Wheeler',
  vehicleNumber: '',
  vehicleModel: '',
  vehicleColor: '',
  licenseNumber: '',
  insuranceExpiry: '',

  // 4. Document Information
  aadhaarNumber: '',
  panNumber: '',
  aadhaarFile: '',
  panFile: '',
  licenseFile: '',
  rcFile: '',
  kycConfirmed: false,
};

export default function AddPartnerPage() {
  const navigate = useNavigate();
  const { addPartner } = useApp();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleFilePick = (key, e) => {
    const file = e.target.files?.[0];
    if (file) {
      updateField(key, file.name);
    }
  };

  const validateStep = (targetStep) => {
    const nextErrors = {};
    if (targetStep === 1) {
      if (!form.name.trim()) nextErrors.name = 'Full name is required';
      if (!form.phone.trim()) nextErrors.phone = 'Mobile number is required';
    } else if (targetStep === 2) {
      if (!form.address.trim()) nextErrors.address = 'Street address is required';
      if (!form.city.trim()) nextErrors.city = 'City is required';
      if (!form.pincode.trim()) nextErrors.pincode = 'Pincode is required';
      if (!form.zone.trim()) nextErrors.zone = 'Operating zone is required';
    } else if (targetStep === 3) {
      if (!form.vehicleNumber.trim())
        nextErrors.vehicleNumber = 'Vehicle registration number is required';
      if (!form.licenseNumber.trim())
        nextErrors.licenseNumber = 'Driving license number is required';
    } else if (targetStep === 4) {
      if (!form.aadhaarNumber.trim())
        nextErrors.aadhaarNumber = 'Aadhaar number is required';
      if (!form.panNumber.trim())
        nextErrors.panNumber = 'PAN number is required';
      if (!form.kycConfirmed)
        nextErrors.kycConfirmed = 'Please confirm KYC document verification';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    setStep((prev) => Math.min(4, prev + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setStep((prev) => Math.max(1, prev - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteOnboarding = (e) => {
    e.preventDefault();
    if (!validateStep(4)) return;

    const created = addPartner({
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim() || 'partner@sevanta.in',
      dob: form.dob,
      gender: form.gender,
      emergencyContact: form.emergencyContact.trim(),
      address: `${form.address.trim()}, ${form.city.trim()}, ${form.state.trim()} - ${form.pincode.trim()}`,
      city: form.city.trim(),
      zone: form.zone.trim(),
      vehicleType: form.vehicleType,
      vehicleNumber: form.vehicleNumber.trim().toUpperCase(),
      vehicleModel: form.vehicleModel.trim(),
      vehicleColor: form.vehicleColor.trim(),
      licenseNumber: form.licenseNumber.trim().toUpperCase(),
      insuranceExpiry: form.insuranceExpiry,
      aadhaarNumber: form.aadhaarNumber.trim(),
      panNumber: form.panNumber.trim().toUpperCase(),
      documents: {
        aadhaar: form.aadhaarFile || 'Aadhaar_Card.pdf',
        pan: form.panFile || 'PAN_Card.pdf',
        license: form.licenseFile || 'Driving_License.pdf',
        rc: form.rcFile || 'Vehicle_RC.pdf',
      },
    });

    toast.success(`${created.name} onboarded successfully!`);
    navigate('/partners');
  };

  const inputCls = (hasError) =>
    `w-full px-3.5 py-2.5 text-xs bg-[#F8F9FB] border rounded-xl text-[#15192C] placeholder-[#94A3B8] focus:outline-none focus:bg-white focus:ring-2 transition-colors ${
      hasError
        ? 'border-[#DC4C4C] focus:border-[#DC4C4C] focus:ring-[#DC4C4C]/10'
        : 'border-[#EAECEF] focus:border-[#38479F] focus:ring-[#38479F]/10'
    }`;

  return (
    <AdminLayout
      title="Add Delivery Partner"
      breadcrumbs={[
        { label: 'Delivery Partners', to: '/partners' },
        { label: 'Add Partner' },
      ]}
    >
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Top Action Bar */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('/partners')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-[#EAECEF] text-[#525866] hover:text-[#15192C] hover:bg-[#F8F9FB] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Delivery Partners
          </button>

          <span className="text-xs font-semibold text-[#64748B]">
            Step {step} of {STEPS.length}
          </span>
        </div>

        {/* 4-Step Progress Bar */}
        <div className="bg-white border border-[#EAECEF] rounded-2xl p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {STEPS.map((item) => {
              const Icon = item.icon;
              const isActive = step === item.id;
              const isCompleted = step > item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id < step) setStep(item.id);
                  }}
                  className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                    isActive
                      ? 'bg-[#F4F6FF] border-[#38479F] shadow-2xs'
                      : isCompleted
                      ? 'bg-emerald-50/50 border-emerald-200/80 cursor-pointer hover:bg-emerald-50'
                      : 'bg-[#F8F9FB] border-[#EAECEF] opacity-75 cursor-default'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      isActive
                        ? 'bg-[#38479F] text-white'
                        : isCompleted
                        ? 'bg-[#16A36A] text-white'
                        : 'bg-white border border-[#EAECEF] text-[#64748B]'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Icon className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-bold truncate ${
                        isActive
                          ? 'text-[#38479F]'
                          : isCompleted
                          ? 'text-[#16A36A]'
                          : 'text-[#15192C]'
                      }`}
                    >
                      {item.id}. {item.title}
                    </p>
                    <p className="text-[11px] text-[#64748B] truncate">
                      {item.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleCompleteOnboarding}
          className="bg-white border border-[#EAECEF] rounded-2xl overflow-hidden shadow-[0_2px_12px_rgba(15,23,42,0.03)]"
        >
          {/* Section Header */}
          <div className="px-6 py-4 bg-[#FAFBFD] border-b border-[#EAECEF] flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#15192C]">
                {STEPS[step - 1].title}
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                {STEPS[step - 1].subtitle}
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#38479F]/10 text-[#38479F] text-[11px] font-bold">
              Step {step} / 4
            </span>
          </div>

          <div className="p-6">
            {/* Step 1: Profile Information */}
            {step === 1 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#15192C] mb-1.5">
                    Full Name <span className="text-[#DC4C4C]">*</span>
                  </label>
                  <input
                    value={form.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    placeholder="e.g. Karthik Shetty"
                    className={inputCls(errors.name)}
                  />
                  {errors.name && (
                    <p className="text-[11px] text-[#DC4C4C] mt-1">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#15192C] mb-1.5">
                    Mobile Number <span className="text-[#DC4C4C]">*</span>
                  </label>
                  <input
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="+91 98450 00000"
                    className={inputCls(errors.phone)}
                  />
                  {errors.phone && (
                    <p className="text-[11px] text-[#DC4C4C] mt-1">
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#15192C] mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="partner@sevanta.in"
                    className={inputCls(false)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#15192C] mb-1.5">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={form.dob}
                    onChange={(e) => updateField('dob', e.target.value)}
                    className={inputCls(false)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#15192C] mb-1.5">
                    Gender
                  </label>
                  <select
                    value={form.gender}
                    onChange={(e) => updateField('gender', e.target.value)}
                    className={inputCls(false)}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#15192C] mb-1.5">
                    Emergency Contact Number
                  </label>
                  <input
                    value={form.emergencyContact}
                    onChange={(e) =>
                      updateField('emergencyContact', e.target.value)
                    }
                    placeholder="+91 98451 11111"
                    className={inputCls(false)}
                  />
                </div>
              </div>
            )}

            {/* Step 2: Address Information */}
            {step === 2 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#15192C] mb-1.5">
                    Street Address / House No.{' '}
                    <span className="text-[#DC4C4C]">*</span>
                  </label>
                  <textarea
                    rows={2}
                    value={form.address}
                    onChange={(e) => updateField('address', e.target.value)}
                    placeholder="e.g. #42, 12th Main Road, HAL 2nd Stage"
                    className={`${inputCls(errors.address)} resize-none`}
                  />
                  {errors.address && (
                    <p className="text-[11px] text-[#DC4C4C] mt-1">
                      {errors.address}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#15192C] mb-1.5">
                    City <span className="text-[#DC4C4C]">*</span>
                  </label>
                  <input
                    value={form.city}
                    onChange={(e) => updateField('city', e.target.value)}
                    placeholder="Bengaluru"
                    className={inputCls(errors.city)}
                  />
                  {errors.city && (
                    <p className="text-[11px] text-[#DC4C4C] mt-1">
                      {errors.city}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#15192C] mb-1.5">
                    State
                  </label>
                  <input
                    value={form.state}
                    onChange={(e) => updateField('state', e.target.value)}
                    placeholder="Karnataka"
                    className={inputCls(false)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#15192C] mb-1.5">
                    Pincode <span className="text-[#DC4C4C]">*</span>
                  </label>
                  <input
                    value={form.pincode}
                    onChange={(e) => updateField('pincode', e.target.value)}
                    placeholder="560038"
                    className={inputCls(errors.pincode)}
                  />
                  {errors.pincode && (
                    <p className="text-[11px] text-[#DC4C4C] mt-1">
                      {errors.pincode}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#15192C] mb-1.5">
                    Operating Zone <span className="text-[#DC4C4C]">*</span>
                  </label>
                  <input
                    value={form.zone}
                    onChange={(e) => updateField('zone', e.target.value)}
                    placeholder="e.g. Indiranagar & Koramangala"
                    className={inputCls(errors.zone)}
                  />
                  {errors.zone && (
                    <p className="text-[11px] text-[#DC4C4C] mt-1">
                      {errors.zone}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Step 3: Vehicle Information */}
            {step === 3 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#15192C] mb-1.5">
                    Vehicle Type
                  </label>
                  <select
                    value={form.vehicleType}
                    onChange={(e) => updateField('vehicleType', e.target.value)}
                    className={inputCls(false)}
                  >
                    <option value="Two-Wheeler">Two-Wheeler</option>
                    <option value="EV Scooter">EV Scooter</option>
                    <option value="Three-Wheeler">Three-Wheeler</option>
                    <option value="Mini Truck">Mini Truck</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#15192C] mb-1.5">
                    Vehicle Registration No.{' '}
                    <span className="text-[#DC4C4C]">*</span>
                  </label>
                  <input
                    value={form.vehicleNumber}
                    onChange={(e) =>
                      updateField('vehicleNumber', e.target.value)
                    }
                    placeholder="KA-01-AB-1234"
                    className={inputCls(errors.vehicleNumber)}
                  />
                  {errors.vehicleNumber && (
                    <p className="text-[11px] text-[#DC4C4C] mt-1">
                      {errors.vehicleNumber}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#15192C] mb-1.5">
                    Vehicle Make & Model
                  </label>
                  <input
                    value={form.vehicleModel}
                    onChange={(e) =>
                      updateField('vehicleModel', e.target.value)
                    }
                    placeholder="e.g. Honda Activa 6G / Ather 450X"
                    className={inputCls(false)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#15192C] mb-1.5">
                    Vehicle Color
                  </label>
                  <input
                    value={form.vehicleColor}
                    onChange={(e) =>
                      updateField('vehicleColor', e.target.value)
                    }
                    placeholder="e.g. Matte Black"
                    className={inputCls(false)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#15192C] mb-1.5">
                    Driving License Number{' '}
                    <span className="text-[#DC4C4C]">*</span>
                  </label>
                  <input
                    value={form.licenseNumber}
                    onChange={(e) =>
                      updateField('licenseNumber', e.target.value)
                    }
                    placeholder="KA0120200012345"
                    className={inputCls(errors.licenseNumber)}
                  />
                  {errors.licenseNumber && (
                    <p className="text-[11px] text-[#DC4C4C] mt-1">
                      {errors.licenseNumber}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#15192C] mb-1.5">
                    Insurance Expiry Date
                  </label>
                  <input
                    type="date"
                    value={form.insuranceExpiry}
                    onChange={(e) =>
                      updateField('insuranceExpiry', e.target.value)
                    }
                    className={inputCls(false)}
                  />
                </div>
              </div>
            )}

            {/* Step 4: Document Information */}
            {step === 4 && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#15192C] mb-1.5">
                      Aadhaar Number <span className="text-[#DC4C4C]">*</span>
                    </label>
                    <input
                      value={form.aadhaarNumber}
                      onChange={(e) =>
                        updateField('aadhaarNumber', e.target.value)
                      }
                      placeholder="1234 5678 9012"
                      className={inputCls(errors.aadhaarNumber)}
                    />
                    {errors.aadhaarNumber && (
                      <p className="text-[11px] text-[#DC4C4C] mt-1">
                        {errors.aadhaarNumber}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#15192C] mb-1.5">
                      PAN Number <span className="text-[#DC4C4C]">*</span>
                    </label>
                    <input
                      value={form.panNumber}
                      onChange={(e) => updateField('panNumber', e.target.value)}
                      placeholder="ABCDE1234F"
                      className={inputCls(errors.panNumber)}
                    />
                    {errors.panNumber && (
                      <p className="text-[11px] text-[#DC4C4C] mt-1">
                        {errors.panNumber}
                      </p>
                    )}
                  </div>
                </div>

                {/* Document Uploads */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { key: 'aadhaarFile', label: 'Aadhaar Card Copy' },
                    { key: 'panFile', label: 'PAN Card Copy' },
                    { key: 'licenseFile', label: 'Driving License Copy' },
                    { key: 'rcFile', label: 'Vehicle RC Book Copy' },
                  ].map((doc) => (
                    <label
                      key={doc.key}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F8F9FB] border border-dashed border-[#CBD5E1] hover:border-[#38479F] hover:bg-[#F4F6FF]/50 transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#15192C]">
                          {doc.label}
                        </p>
                        <p className="text-[11px] text-[#64748B] truncate mt-0.5">
                          {form[doc.key] || 'Click to upload PDF, JPG, or PNG'}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#EAECEF] text-[11px] font-semibold text-[#38479F] shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        {form[doc.key] ? 'Change' : 'Upload'}
                      </span>
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={(e) => handleFilePick(doc.key, e)}
                        className="hidden"
                      />
                    </label>
                  ))}
                </div>

                {/* Confirmation Checkbox */}
                <div>
                  <label className="inline-flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={form.kycConfirmed}
                      onChange={(e) =>
                        updateField('kycConfirmed', e.target.checked)
                      }
                      className="mt-0.5 w-4 h-4 rounded border-[#CBD5E1] text-[#38479F] focus:ring-[#38479F]"
                    />
                    <span className="text-xs text-[#525866]">
                      I confirm that the partner profile, address, vehicle, and KYC document details have been verified for onboarding.
                    </span>
                  </label>
                  {errors.kycConfirmed && (
                    <p className="text-[11px] text-[#DC4C4C] mt-1">
                      {errors.kycConfirmed}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer Navigation */}
          <div className="px-6 py-4 bg-[#FAFBFD] border-t border-[#EAECEF] flex items-center justify-between gap-3">
            <div>
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white border border-[#EAECEF] text-[#525866] hover:text-[#15192C] hover:bg-[#F8F9FB] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Previous
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate('/partners')}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white border border-[#EAECEF] text-[#525866] hover:text-[#15192C] hover:bg-[#F8F9FB] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>

            <div>
              {step < 4 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#38479F] text-white hover:bg-[#2E3B87] shadow-[0_6px_16px_-4px_rgba(56,71,159,0.38)] transition-all cursor-pointer"
                >
                  Next Step
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#16A36A] text-white hover:bg-[#128A59] shadow-[0_6px_16px_-4px_rgba(22,163,106,0.38)] transition-all cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Complete Onboarding
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
