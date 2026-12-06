"use client";

import { useEffect, useState } from 'react';

import {
  UserRound,
  ShieldCheck,
  Pencil,
  Save,
  X,
  Mail,
  Phone,
  MapPin,
  LockKeyhole,
  CheckCircle2,
  BriefcaseBusiness,
} from 'lucide-react';

import { Button } from '@/components/portal-ui/button';
import { Input } from '@/components/portal-ui/input';
import { Label } from '@/components/portal-ui/label';

import {
  getAdminProfile,
  updateAdminProfile,
  ADMIN_PROFILE_EVENT,
} from '@/api/adminProfile.api';

import type {
  AdminProfile,
  EditableAdminProfile,
} from '@/types/adminProfile';

function toForm(
  profile: AdminProfile
): EditableAdminProfile {
  return {
    firstName: profile.firstName,
    lastName: profile.lastName,
    email: profile.email,
    phone: profile.phone,
  };
}

const fields: {
  key: keyof EditableAdminProfile;
  label: string;
  type: string;
}[] = [
  {
    key: 'firstName',
    label: 'First Name',
    type: 'text',
  },
  {
    key: 'lastName',
    label: 'Last Name',
    type: 'text',
  },
  {
    key: 'email',
    label: 'Email Address',
    type: 'email',
  },
  {
    key: 'phone',
    label: 'Phone Number',
    type: 'tel',
  },
];

function ReadOnlyField({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="space-y-2">
      <Label className="text-xs font-semibold text-gray-600">
        {label}
      </Label>

      <div className="flex min-h-11 items-center rounded-lg border border-[#E2E2E2] bg-[#F8F8F8] px-3 py-2 text-sm text-[#0A1F44]">
        {value || 'Not provided'}
      </div>
    </div>
  );
}

export default function AdminProfilePage() {

  const [loadedProfile, setProfile] = useState<Awaited<ReturnType<typeof getAdminProfile>>>();
  const [loadedForm, setForm] = useState<EditableAdminProfile>();
  const [loadError, setLoadError] = useState("");

  const [tab, setTab] =
    useState<'profile' | 'security'>('profile');

  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    let request = 0;
    async function refresh() {
      const current = ++request;
      try {
        const next = await getAdminProfile();
        if (!active || current !== request) return;
        setProfile(next);
        setForm(previous => previous ?? toForm(next));
        setLoadError("");

      } catch (error) {
        if (active && current === request) {
          setLoadError(error instanceof Error ? error.message : "Unable to load profile.");
        }
      }
    }
    void refresh();
    window.addEventListener(ADMIN_PROFILE_EVENT, refresh);
    return () => {
      active = false;
      window.removeEventListener(ADMIN_PROFILE_EVENT, refresh);
    };
  }, []);

  if (!loadedProfile || !loadedForm) {
    return loadError ? <p role="alert">{loadError}</p> : <p role="status">Loading profile...</p>;
  }

  const profile = loadedProfile;
  const form = loadedForm;

  function startEditing() {
    setForm(toForm(profile));
    setEditing(true);
    setError('');
    setSuccess('');
  }

  function cancelEditing() {
    setForm(toForm(profile));
    setEditing(false);
    setError('');
  }

  async function saveProfile() {

    setError('');
    setSuccess('');

    try {

      const updated = await updateAdminProfile(form);

      setProfile(updated);
      setForm(toForm(updated));
      setEditing(false);

      setSuccess(
        'Your profile has been updated successfully.'
      );

    } catch (e) {

      setError(
        e instanceof Error
          ? e.message
          : 'Unable to update profile.'
      );

    }
  }

  function switchTab(
    value: 'profile' | 'security'
  ) {

    if (
      editing &&
      !window.confirm('Discard unsaved changes?')
    ) {
      return;
    }

    cancelEditing();
    setSuccess('');
    setTab(value);
  }

  const initials =
    `${profile.firstName[0] || ''}${profile.lastName[0] || ''}`
      .toUpperCase();

  return (

    <main className="mx-auto w-full max-w-6xl space-y-6 p-4 pb-24 sm:p-6 lg:pb-6">

      {/* Page Heading */}

      <div>
        <h1 className="text-2xl font-bold text-[#0A1F44]">
          My Profile
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Manage your personal information and account settings.
        </p>
      </div>

      {/* Profile Summary */}

      <section className="rounded-xl border border-[#E2E2E2] bg-white p-5 sm:p-6">

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">

          <div className="flex size-20 shrink-0 items-center justify-center rounded-full bg-[#0A1F44] text-2xl font-bold text-white">
            {initials}
          </div>

          <div className="min-w-0 flex-1">

            <h2 className="break-words text-xl font-bold text-[#0A1F44]">
              {profile.firstName} {profile.lastName}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {profile.department}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">

              <span className="rounded-md bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
                {profile.role}
              </span>

              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                profile.status === 'Active'
                  ? 'bg-green-50 text-green-700'
                  : 'bg-gray-100 text-gray-600'
              }`}>
                {profile.status} Account
              </span>

            </div>

          </div>

          <div className="space-y-3 text-xs text-gray-600">

            <div className="flex items-center gap-2">
              <Mail className="size-4 shrink-0" />
              <span className="break-all">
                {profile.email}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Phone className="size-4 shrink-0" />
              {profile.phone || 'Phone not provided'}
            </div>

            <div className="flex items-center gap-2">
              <MapPin className="size-4 shrink-0" />
              {profile.location}
            </div>

          </div>

        </div>

      </section>

      {/* Success Message */}

      {success && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          <CheckCircle2 className="size-5 shrink-0" />
          {success}
        </div>
      )}

      {/* Main Panel */}

      <section className="overflow-hidden rounded-xl border border-[#E2E2E2] bg-white">

        {/* Tabs */}

        <div className="flex gap-2 overflow-x-auto border-b px-4 pt-2">

          <button
            type="button"
            onClick={() => switchTab('profile')}
            className={`flex shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-3 py-4 text-sm font-semibold ${
              tab === 'profile'
                ? 'border-[#FF6A00] text-[#0A1F44]'
                : 'border-transparent text-gray-500'
            }`}
          >
            <UserRound className="size-4" />
            Personal Information
          </button>

          <button
            type="button"
            onClick={() => switchTab('security')}
            className={`flex shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-3 py-4 text-sm font-semibold ${
              tab === 'security'
                ? 'border-[#FF6A00] text-[#0A1F44]'
                : 'border-transparent text-gray-500'
            }`}
          >
            <ShieldCheck className="size-4" />
            Security
          </button>

        </div>

        {/* Personal Information */}

        {tab === 'profile' && (

          <div className="space-y-6 p-4 sm:p-6">

            <div className="flex flex-wrap items-center justify-between gap-3">

              <div>
                <h3 className="text-lg font-bold text-[#0A1F44]">
                  Personal Information
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  Update your personal and contact details.
                </p>
              </div>

              {!editing && (
                <Button
                  variant="outline"
                  onClick={startEditing}
                >
                  <Pencil className="size-4" />
                  Edit Profile
                </Button>
              )}

            </div>

            <form
              className="space-y-6"
              onSubmit={e => {
                e.preventDefault();
                saveProfile();
              }}
            >

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                {fields.map(field => (

                  <div
                    key={field.key}
                    className="space-y-2"
                  >

                    <Label
                      htmlFor={field.key}
                      className="text-xs font-semibold text-gray-600"
                    >
                      {field.label}
                    </Label>

                    <Input
                      id={field.key}
                      type={field.type}
                      value={
                        editing
                          ? form[field.key]
                          : profile[field.key]
                      }
                      readOnly={!editing}
                      placeholder="Not provided"
                      onChange={e => {
                        setForm(previous => ({
                          ...(previous ?? form),
                          [field.key]: e.target.value,
                        }));

                        setError('');
                        setSuccess('');
                      }}
                      className={`h-11 ${
                        !editing
                          ? 'bg-[#F8F8F8]'
                          : 'bg-white'
                      }`}
                    />

                  </div>

                ))}

              </div>

              {/* Employee Information */}

              <div className="space-y-5 border-t pt-6">

                <div className="flex items-center gap-3">

                  <div className="rounded-lg bg-gray-100 p-3">
                    <BriefcaseBusiness className="size-5 text-[#0A1F44]" />
                  </div>

                  <div>
                    <h3 className="font-bold text-[#0A1F44]">
                      Employee Information
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                      Your assigned role and workplace details.
                    </p>
                  </div>

                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                  <ReadOnlyField
                    label="Employee ID"
                    value={profile.employeeId}
                  />

                  <ReadOnlyField
                    label="Assigned Role"
                    value={profile.role}
                  />

                  <ReadOnlyField
                    label="Department"
                    value={profile.department}
                  />

                  <ReadOnlyField
                    label="Assigned Location"
                    value={profile.location}
                  />

                  <ReadOnlyField
                    label="Account Status"
                    value={profile.status}
                  />

                </div>

              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              {editing && (

                <div className="flex flex-wrap justify-end gap-3 border-t pt-5">

                  <Button
                    type="button"
                    variant="outline"
                    onClick={cancelEditing}
                  >
                    <X className="size-4" />
                    Cancel
                  </Button>

                  <Button
                    type="submit"
                    className="bg-[#FF6A00] font-semibold text-[#0A1F44] hover:bg-[#E05E00]"
                  >
                    <Save className="size-4" />
                    Save Changes
                  </Button>

                </div>

              )}

            </form>

          </div>

        )}

        {/* Security Section */}

        {tab === 'security' && (

          <div className="space-y-6 p-4 sm:p-6">

            <div>
              <h3 className="text-lg font-bold text-[#0A1F44]">
                Account Security
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Manage your account password and security.
              </p>
            </div>

            <div className="max-w-xl space-y-5 rounded-xl border p-5">

              <div className="flex items-center gap-3">

                <div className="rounded-lg bg-gray-100 p-3">
                  <LockKeyhole className="size-5 text-[#0A1F44]" />
                </div>

                <div>
                  <h4 className="font-semibold text-[#0A1F44]">
                    Change Password
                  </h4>

                  <p className="text-xs text-gray-500">
                    Update your account password securely.
                  </p>
                </div>

              </div>

              {[
                'Current Password',
                'New Password',
                'Confirm New Password',
              ].map(label => (

                <div
                  key={label}
                  className="space-y-2"
                >

                  <Label>{label}</Label>

                  <Input
                    disabled
                    type="password"
                    placeholder="••••••••"
                    className="h-11"
                  />

                </div>

              ))}

              <Button
                disabled
                className="bg-[#0A1F44] text-white"
              >
                Update Password
              </Button>

              <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                Password management will be available
                after secure authentication is connected.
                This is a demonstration interface.
              </p>

            </div>

          </div>

        )}

      </section>

    </main>

  );
}