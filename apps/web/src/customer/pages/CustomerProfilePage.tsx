"use client";

import { useApiResource } from "@/hooks/useApiResource";
import { useEffect, useState } from 'react';

import {
  UserRound,
  Pencil,
  ShieldCheck,
  History,
  Save,
  X,
  LockKeyhole,
  Mail,
  Phone,
  MapPin,
  CheckCircle2,
  Eye,
  EyeOff,
} from 'lucide-react';

import { Button } from '@/components/portal-ui/button';
import { Input } from '@/components/portal-ui/input';
import { Label } from '@/components/portal-ui/label';

import {
  getCustomerProfile,
  listCustomerDocuments,
  downloadCustomerDocument,
  updateCustomerProfile,
  getProfileChangeHistory,
  PROFILE_EVENT,
} from '@/api/customerProfile.api';

import type {
  CustomerProfile,
  EditableProfile,
  ProfileChange,
} from '@/types/customerProfile';

type Tab = 'profile' | 'security' | 'history';

const fieldLabels: Record<
  keyof EditableProfile,
  string
> = {
  firstName: 'First Name',
  lastName: 'Last Name',
  email: 'Email Address',
  phone: 'Phone Number',
  trn: 'TRN',
  dateOfBirth: 'Date of Birth',
  address: 'Residential Address',
  parish: 'Parish',
};

const tabs = [
  {
    id: 'profile' as const,
    label: 'Personal Information',
    icon: UserRound,
  },
  {
    id: 'security' as const,
    label: 'Security',
    icon: ShieldCheck,
  },
  {
    id: 'history' as const,
    label: 'Change History',
    icon: History,
  },
];

function toForm(
  profile: CustomerProfile
): EditableProfile {
  return {
    firstName: profile.firstName,
    lastName: profile.lastName,
    email: profile.email,
    phone: profile.phone,
    trn: profile.trn,
    dateOfBirth: profile.dateOfBirth,
    address: profile.address,
    parish: profile.parish,
  };
}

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

      <div className="flex min-h-11 items-center break-all rounded-lg border border-[#E2E2E2] bg-[#F8F8F8] px-3 py-2 text-sm text-[#0A1F44]">
        {value || 'Not provided'}
      </div>

    </div>
  );
}

export default function CustomerProfilePage() {

  const { data: documents, error: documentsError } = useApiResource(listCustomerDocuments);
  const [downloadError, setDownloadError] = useState("");
  const [loadedProfile, setProfile] = useState<Awaited<ReturnType<typeof getCustomerProfile>>>();
  const [loadedForm, setForm] = useState<EditableProfile>();
  const [loadError, setLoadError] = useState("");
  const [history, setHistory] = useState<ProfileChange[]>([]);

  const [tab, setTab] =
    useState<Tab>('profile');

  const [editing, setEditing] = useState(false);
  const [showTrn, setShowTrn] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    let request = 0;
    async function refresh() {
      const current = ++request;
      try {
        const [next, changes] = await Promise.all([getCustomerProfile(), getProfileChangeHistory()]);
        if (!active || current !== request) return;
        setProfile(next);
        setForm(previous => previous ?? toForm(next));
        setLoadError("");
        setHistory(changes);
      } catch (error) {
        if (active && current === request) {
          setLoadError(error instanceof Error ? error.message : "Unable to load profile.");
        }
      }
    }
    void refresh();
    window.addEventListener(PROFILE_EVENT, refresh);
    return () => {
      active = false;
      window.removeEventListener(PROFILE_EVENT, refresh);
    };
  }, []);

  if (!loadedProfile || !loadedForm) {
    return loadError ? <p role="alert">{loadError}</p> : <p role="status">Loading profile...</p>;
  }

  const profile = loadedProfile;
  const form = loadedForm;

  function changeField(
    field: keyof EditableProfile,
    value: string
  ) {
    setForm(previous => ({
      ...(previous ?? form),
      [field]: value,
    }));

    setError('');
    setSuccess('');
  }

  function startEditing() {
    setForm(toForm(profile));
    setEditing(true);
    setError('');
    setSuccess('');
  }

  function cancelEditing() {
    setForm(toForm(profile));
    setEditing(false);
    setShowTrn(false);
    setError('');
  }

  async function saveProfile() {

    setError('');
    setSuccess('');

    try {

      const updated =
        await updateCustomerProfile(form);

      setProfile(updated);
      setForm(toForm(updated));

      setHistory(
        await getProfileChangeHistory()
      );

      setEditing(false);
      setShowTrn(false);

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

  function switchTab(value: Tab) {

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

  const fields: {
    key: keyof EditableProfile;
    type?: string;
  }[] = [
    { key: 'firstName' },
    { key: 'lastName' },
    { key: 'email', type: 'email' },
    { key: 'phone', type: 'tel' },
    { key: 'dateOfBirth', type: 'date' },
    { key: 'parish' },
  ];

  function historyValue(
    field: keyof EditableProfile,
    value: string
  ) {
    if (!value) return 'Not provided';

    if (field === 'trn') {
      return `•••••${value.slice(-4)}`;
    }

    if (field === 'dateOfBirth') {
      return 'Hidden for privacy';
    }

    return value;
  }

  return (

    <main className="mx-auto w-full max-w-6xl space-y-6 p-4 pb-24 sm:p-6 lg:pb-6">

      {/* Page heading */}

      <div>
        <h1 className="text-2xl font-bold text-[#0A1F44]">
          My Profile
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Manage your personal information and account settings.
        </p>
      </div>

      {/* Profile summary */}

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
              {profile.accountType} Account
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2">

              <span className="rounded-md bg-orange-50 px-3 py-1 font-mono text-xs font-bold text-orange-700">
                {profile.mailboxId}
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

          <div className="space-y-2 text-xs text-gray-600">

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
              {profile.branch}, Jamaica
            </div>

          </div>

        </div>

      </section>

      {/* Success message */}

      {success && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          <CheckCircle2 className="size-5 shrink-0" />
          {success}
        </div>
      )}

      {/* Main profile panel */}

      <section className="overflow-hidden rounded-xl border border-[#E2E2E2] bg-white">

        {/* Tabs */}

        <div className="flex gap-2 overflow-x-auto border-b px-4 pt-2">

          {tabs.map(item => (

            <button
              key={item.id}
              type="button"
              onClick={() => switchTab(item.id)}
              className={`flex shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-3 py-4 text-xs font-semibold sm:text-sm ${
                tab === item.id
                  ? 'border-[#FF6A00] text-[#0A1F44]'
                  : 'border-transparent text-gray-500'
              }`}
            >

              <item.icon className="size-4" />

              {item.label}

            </button>

          ))}

        </div>

        {/* Personal information */}

        {tab === 'profile' && (

          <div className="space-y-6 p-4 sm:p-6">

            <div className="flex flex-wrap items-center justify-between gap-3">

              <div>
                <h3 className="text-lg font-bold text-[#0A1F44]">
                  Personal Information
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  Keep your account information up to date.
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
                      {fieldLabels[field.key]}
                    </Label>

                    <Input
                      id={field.key}
                      type={field.type || 'text'}
                      value={
                        editing
                          ? form[field.key]
                          : profile[field.key]
                      }
                      readOnly={!editing}
                      onChange={e =>
                        changeField(
                          field.key,
                          e.target.value
                        )
                      }
                      max={
                        field.type === 'date'
                          ? new Date()
                              .toISOString()
                              .slice(0, 10)
                          : undefined
                      }
                      placeholder="Not provided"
                      className={`h-11 ${
                        !editing
                          ? 'bg-[#F8F8F8]'
                          : 'bg-white'
                      }`}
                    />

                  </div>

                ))}

                {/* TRN */}

                <div className="space-y-2">

                  <Label
                    htmlFor="trn"
                    className="text-xs font-semibold text-gray-600"
                  >
                    Taxpayer Registration Number (TRN)
                  </Label>

                  <div className="relative">

                    <Input
                      id="trn"
                      type={
                        editing && showTrn
                          ? 'text'
                          : 'password'
                      }
                      value={
                        editing
                          ? form.trn
                          : profile.trn
                      }
                      readOnly={!editing}
                      inputMode="numeric"
                      maxLength={9}
                      placeholder="Not provided"
                      onChange={e =>
                        changeField(
                          'trn',
                          e.target.value.replace(/\D/g, '')
                        )
                      }
                      className={`h-11 pr-11 ${
                        !editing
                          ? 'bg-[#F8F8F8]'
                          : ''
                      }`}
                    />

                    {editing && (
                      <button
                        type="button"
                        aria-label={
                          showTrn
                            ? 'Hide TRN'
                            : 'Show TRN'
                        }
                        onClick={() =>
                          setShowTrn(value => !value)
                        }
                        className="absolute right-3 top-3 text-gray-500"
                      >
                        {showTrn
                          ? <EyeOff className="size-4" />
                          : <Eye className="size-4" />}
                      </button>
                    )}

                  </div>

                </div>

                <ReadOnlyField
                  label="Country"
                  value={profile.country}
                />

                <div className="space-y-2 sm:col-span-2">

                  <Label
                    htmlFor="address"
                    className="text-xs font-semibold text-gray-600"
                  >
                    Residential Address
                  </Label>

                  <textarea
                    id="address"
                    rows={3}
                    readOnly={!editing}
                    value={
                      editing
                        ? form.address
                        : profile.address
                    }
                    onChange={e =>
                      changeField(
                        'address',
                        e.target.value
                      )
                    }
                    placeholder="Enter your residential address"
                    className={`w-full resize-y rounded-lg border border-[#E2E2E2] p-3 text-sm outline-none focus:border-[#0A1F44] ${
                      !editing
                        ? 'bg-[#F8F8F8]'
                        : 'bg-white'
                    }`}
                  />

                </div>

              </div>

              {/* Account information */}

              <div className="space-y-5 border-t pt-6">

                <div>
                  <h3 className="font-bold text-[#0A1F44]">
                    Account Information
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Contact support to request changes to these details.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                  <ReadOnlyField
                    label="Customer ID"
                    value={profile.customerId}
                  />

                  <ReadOnlyField
                    label="Mailbox ID"
                    value={profile.mailboxId}
                  />

                  <ReadOnlyField
                    label="Account Type"
                    value={profile.accountType}
                  />

                  <ReadOnlyField
                    label="Preferred Branch"
                    value={profile.branch}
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

        {/* Security */}

        {tab === "profile" && (
          <section className="space-y-2 rounded-lg border bg-white p-4">
            <h2 className="font-semibold text-[#0A1F44]">Registration documents</h2>
            {documentsError || downloadError ? <p role="alert">{documentsError || downloadError}</p> : null}
            {!documents && !documentsError && <p role="status">Loading documents...</p>}
            {documents?.length === 0 && <p>No documents uploaded.</p>}
            {documents?.map(document => <Button key={document.id} variant="outline" onClick={() => {
              setDownloadError("");
              void downloadCustomerDocument(document).catch((failure: unknown) => setDownloadError(failure instanceof Error ? failure.message : "Download failed."));
            }}>{document.name}</Button>)}
          </section>
        )}

        {tab === 'security' && (

          <div className="space-y-6 p-4 sm:p-6">

            <div>
              <h3 className="text-lg font-bold text-[#0A1F44]">
                Account Security
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Manage your password and account protection.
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

        {/* Change history */}

        {tab === 'history' && (

          <div className="space-y-5 p-4 sm:p-6">

            <div>
              <h3 className="text-lg font-bold text-[#0A1F44]">
                Profile Change History
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Review recent changes to your account information.
              </p>
            </div>

            {history.length === 0 ? (

              <div className="rounded-xl border border-dashed py-14 text-center">

                <History className="mx-auto mb-3 size-10 text-gray-300" />

                <h4 className="font-semibold text-[#0A1F44]">
                  No changes recorded
                </h4>

                <p className="mt-2 text-xs text-gray-500">
                  Your profile updates will appear here.
                </p>

              </div>

            ) : (

              <div className="overflow-x-auto rounded-lg border">

                <table className="w-full min-w-[650px] text-left text-xs">

                  <thead className="bg-[#F8F8F8] text-gray-600">

                    <tr>
                      {[
                        'Field',
                        'Previous Value',
                        'Updated Value',
                        'Changed By',
                        'Date & Time',
                      ].map(label => (

                        <th
                          key={label}
                          className="whitespace-nowrap p-4 font-semibold"
                        >
                          {label}
                        </th>

                      ))}
                    </tr>

                  </thead>

                  <tbody className="divide-y">

                    {history.map(item => (

                      <tr key={item.id}>

                        <td className="p-4 font-semibold text-[#0A1F44]">
                          {fieldLabels[item.field]}
                        </td>

                        <td className="max-w-[200px] break-all p-4 text-gray-500">
                          {historyValue(
                            item.field,
                            item.previousValue
                          )}
                        </td>

                        <td className="max-w-[200px] break-all p-4 font-medium text-green-700">
                          {historyValue(
                            item.field,
                            item.newValue
                          )}
                        </td>

                        <td className="p-4">
                          {item.changedBy}
                        </td>

                        <td className="whitespace-nowrap p-4 text-gray-500">
                          {new Date(
                            item.changedAt
                          ).toLocaleString('en-GB')}
                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )}

          </div>

        )}

      </section>

    </main>

  );
}