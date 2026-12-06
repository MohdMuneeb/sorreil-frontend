"use client";
import { encodeAttachment, type AttachmentInput } from "@/lib/attachment";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import AuthLayout from "@/public/components/AuthLayout";
import { LOCAL_DEMO_CHALLENGE_KEY, VERIFICATION_EMAIL_KEY, registerCustomer } from "@/api/auth.api";
import { Button } from "@/components/portal-ui/button";
import { Input } from "@/components/portal-ui/input";

import type {
  AccountType,
  RegistrationInput,
} from "@/types/auth";

const parishes = [
  "Kingston",
  "St. Andrew",
  "St. Thomas",
  "Portland",
  "St. Mary",
  "St. Ann",
  "Trelawny",
  "St. James",
  "Hanover",
  "Westmoreland",
  "St. Elizabeth",
  "Manchester",
  "Clarendon",
  "St. Catherine",
];

const branches = [
  "Kingston",
  "Montego Bay",
  "Mandeville",
  "Savanna-la-Mar",
  "Santa Cruz",
];

interface FieldProps {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
}

function Field({
  label,
  name,
  type = "text",
  required = true,
  placeholder,
}: FieldProps) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold text-[#0A1F44]">
        {label}
      </span>

      <Input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        className="h-11 bg-[#F8F8F8]"
      />
    </label>
  );
}

function SelectField({
  label,
  name,
  options,
  required = true,
}: {
  label: string;
  name: string;
  options: string[];
  required?: boolean;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold text-[#0A1F44]">
        {label}
      </span>

      <select
        name={name}
        required={required}
        defaultValue=""
        className="h-11 w-full rounded-md border border-[#E2E2E2] bg-[#F8F8F8] px-3 text-sm"
      >
        <option value="">Select an option</option>

        {options.map(option => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function SignupPage() {
  const router = useRouter();

  const [accountType, setAccountType] =
    useState<AccountType>("Personal");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isBusiness = accountType === "Business";

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const form = new FormData(event.currentTarget);

      const value = (name: string) =>
        String(form.get(name) || "").trim();

      const password = String(form.get("password") ?? "");
      const passwordBytes = new TextEncoder().encode(password).length;

      if (passwordBytes < 12 || passwordBytes > 72) {
        throw new Error(
          "Password must be between 12 and 72 UTF-8 bytes."
        );
      }

      if (password !== String(form.get("confirmPassword") ?? "")) {
        throw new Error("Passwords do not match.");
      }

      const contactName = value("primaryContactName");
      const nameParts = contactName.split(/\s+/);

      const firstName = isBusiness
        ? nameParts[0]
        : value("firstName");

      const lastName = isBusiness
        ? nameParts.slice(1).join(" ")
        : value("lastName");

      if (isBusiness && !contactName) {
        throw new Error("Please enter the primary contact name.");
      }

      if (!isBusiness && (!firstName || !lastName)) {
        throw new Error(
          "Please enter a complete first and last name."
        );
      }

      if (
        !isBusiness &&
        !/^\d{9}$/.test(value("trn"))
      ) {
        throw new Error("TRN must contain 9 digits.");
      }

      if (!isBusiness && value("dateOfBirth")) {
        const dob = new Date(value("dateOfBirth"));

        if (
          Number.isNaN(dob.getTime()) ||
          dob > new Date()
        ) {
          throw new Error("Enter a valid date of birth.");
        }
      }

      const documents: {
        type: string;
        fileName: string;
        file: AttachmentInput;
      }[] = [];

      {
        const documentFields = isBusiness ? [
          ["businessCertificate", "Business Certificate"],
          ["taxId", "Tax ID"],
          ["ownerId", "Owner ID"],
          ["proofOfAddress", "Proof of Address"],
        ] : [["personalId", "Personal ID"], ["personalAddressProof", "Proof of Address"]];

        for (const [field, type] of documentFields) {
          const file = form.get(field);

          if (file instanceof File && file.size > 0) {
            if (file.size > 3 * 1024 * 1024) {
              throw new Error(
                `${type} must be 3 MiB or smaller.`
              );
            }

            if (
              ![
                "application/pdf",
                "image/jpeg",
                "image/png",
              ].includes(file.type)
            ) {
              throw new Error(
                `${type} must be PDF, JPG or PNG.`
              );
            }

            documents.push({
              type,
              fileName: file.name,
              file: await encodeAttachment(file),
            });
          }
        }
      }

      const input: RegistrationInput & { password: string } = {
        password,
        accountType,

        firstName,
        lastName,

        email: isBusiness
          ? value("primaryContactEmail")
          : value("email"),

        phone: isBusiness
          ? value("primaryContactPhone")
          : value("phone"),

        dateOfBirth: isBusiness
          ? undefined
          : value("dateOfBirth"),

        trn: isBusiness
          ? undefined
          : value("trn"),

        businessName: isBusiness
          ? value("businessName")
          : undefined,

        businessRegistration: isBusiness
          ? value("businessRegistration")
          : undefined,

        primaryContactName: isBusiness
          ? contactName
          : undefined,

        primaryContactEmail: isBusiness
          ? value("primaryContactEmail")
          : undefined,

        primaryContactPhone: isBusiness
          ? value("primaryContactPhone")
          : undefined,

        businessEmail: isBusiness
          ? value("businessEmail")
          : undefined,

        businessPhone: isBusiness
          ? value("businessPhone")
          : undefined,

        billingContactName: isBusiness
          ? value("billingContactName") || undefined
          : undefined,

        billingContactEmail: isBusiness
          ? value("billingContactEmail") || undefined
          : undefined,

        website: isBusiness
          ? value("website") || undefined
          : undefined,

        documents,

        addressLine1: value("addressLine1"),
        addressLine2: value("addressLine2"),

        parish: value("parish"),
        branch: value("branch"),

        shippingMethod:
          value("shippingMethod") === "Sea"
            ? "Sea"
            : "Air",

        referralSource: value("referralSource"),
        referralCode: value("referralCode"),

        acceptedTerms: form.get("acceptedTerms") === "on",
      };

      const customer = await registerCustomer(input);
      sessionStorage.setItem(VERIFICATION_EMAIL_KEY, customer.email);
      if (customer.demoChallenge) {
        sessionStorage.setItem(LOCAL_DEMO_CHALLENGE_KEY, customer.demoChallenge);
      } else {
        sessionStorage.removeItem(LOCAL_DEMO_CHALLENGE_KEY);
      }

      router.push(
        customer.demoChallenge ? "/verify-email?demo=1"
          : customer.verificationEmailSent === false ? "/verify-email?delivery=failed" : "/verify-email"
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create your account."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <main className="min-h-screen bg-[#F2F2F2] px-4 py-10">

        <section className="mx-auto max-w-5xl rounded-xl border border-[#E2E2E2] bg-white p-5 shadow-sm sm:p-8">

          {/* Heading */}

          <div className="mb-7 text-center">
            <h1 className="text-2xl font-bold text-[#0A1F44]">
              Create your Surreil account
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Choose your account type and add sample
              details. You will verify your email in
              the next step.
            </p>
          </div>

          {/* Account Type */}

          <div className="mb-7 grid grid-cols-2 gap-2 rounded-lg bg-[#F2F2F2] p-1.5">

            {(["Personal", "Business"] as const).map(type => (
              <button
                key={type}
                type="button"
                disabled={loading}
                onClick={() => {
                  setAccountType(type);
                  setError("");
                }}
                className={`rounded-md py-3 text-sm font-semibold transition ${
                  accountType === type
                    ? "bg-[#0A1F44] text-white"
                    : "text-[#0A1F44] hover:bg-white"
                }`}
              >
                {type}
              </button>
            ))}

          </div>

          <form
            key={accountType}
            onSubmit={handleSubmit}
            className="space-y-6"
          >

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

              {!isBusiness ? (
                <>
                  <Field
                    label="First name"
                    name="firstName"
                  />

                  <Field
                    label="Last name"
                    name="lastName"
                  />

                  <Field
                    label="Email address"
                    name="email"
                    type="email"
                  />

                  <Field
                    label="Phone number"
                    name="phone"
                    type="tel"
                  />

                  <Field
                    label="Date of birth"
                    name="dateOfBirth"
                    type="date"
                  />

                  <Field
                    label="TRN (9 digits)"
                    name="trn"
                    placeholder="123456789"
                  />
                  <Field label="Personal ID (optional)" name="personalId" type="file" required={false} />
                  <Field label="Proof of address (optional)" name="personalAddressProof" type="file" required={false} />
                </>
              ) : (
                <>
                  <Field
                    label="Legal business name"
                    name="businessName"
                  />

                  <Field
                    label="Business TRN or registration"
                    name="businessRegistration"
                  />

                  <Field
                    label="Primary contact name"
                    name="primaryContactName"
                  />

                  <Field
                    label="Primary contact email"
                    name="primaryContactEmail"
                    type="email"
                  />

                  <Field
                    label="Primary contact phone"
                    name="primaryContactPhone"
                    type="tel"
                  />

                  <Field
                    label="Business email address"
                    name="businessEmail"
                    type="email"
                  />

                  <Field
                    label="Billing contact name (optional)"
                    name="billingContactName"
                    required={false}
                  />

                  <Field
                    label="Billing contact email (optional)"
                    name="billingContactEmail"
                    type="email"
                    required={false}
                  />

                  <Field
                    label="Business phone"
                    name="businessPhone"
                    type="tel"
                  />

                  <div className="rounded-lg border bg-[#F8F8F8] p-4 sm:col-span-2 lg:col-span-3">

                    <h2 className="text-sm font-semibold text-[#0A1F44]">
                      Business documents
                    </h2>

                    <p className="mb-4 mt-1 text-xs text-gray-500">
                      Optional PDF, JPG or PNG. Maximum 3 MiB per file. Files are stored privately.
                    </p>

                    <div className="grid gap-4 sm:grid-cols-2">

                      <Field
                        label="Business Certificate"
                        name="businessCertificate"
                        type="file"
                        required={false}
                      />

                      <Field
                        label="Tax ID"
                        name="taxId"
                        type="file"
                        required={false}
                      />

                      <Field
                        label="Owner ID"
                        name="ownerId"
                        type="file"
                        required={false}
                      />

                      <Field
                        label="Proof of Address"
                        name="proofOfAddress"
                        type="file"
                        required={false}
                      />

                    </div>

                  </div>

                  <Field
                    label="Website / Social Media (optional)"
                    name="website"
                    required={false}
                  />
                </>
              )}

              <Field
                label="Password"
                name="password"
                type="password"
                placeholder="Minimum 12 characters"
              />

              <Field
                label="Confirm password"
                name="confirmPassword"
                type="password"
              />

              <Field
                label="Address line 1"
                name="addressLine1"
              />

              <Field
                label="Address line 2 (optional)"
                name="addressLine2"
                required={false}
              />

              <SelectField
                label="Parish"
                name="parish"
                options={parishes}
              />

              <SelectField
                label="Preferred branch"
                name="branch"
                options={branches}
              />

              <SelectField
                label="Preferred shipping method"
                name="shippingMethod"
                options={["Air", "Sea"]}
              />

              <SelectField
                label="Referral source (optional)"
                name="referralSource"
                required={false}
                options={[
                  "Google",
                  "Social Media",
                  "Friend or Family",
                  "Other",
                ]}
              />

              <Field
                label="Referral code (optional)"
                name="referralCode"
                required={false}
              />

            </div>

            {/* Acknowledgement */}

            <label className="flex items-start gap-3 rounded-lg border bg-[#F8F8F8] p-4">

              <input
                type="checkbox"
                name="acceptedTerms"
                required
                className="mt-0.5 size-4 accent-[#FF6A00]"
              />

              <span className="text-xs leading-5 text-gray-600">
                I accept the {" "}
                <Link href="/terms" target="_blank" className="underline">Terms and Conditions</Link>
              </span>

            </label>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {/* Submit */}

            <div className="flex flex-col items-center gap-4">

              <Button
                type="submit"
                disabled={loading}
                className="min-h-11 w-full bg-[#FF6A00] px-12 font-semibold text-[#0A1F44] hover:bg-[#E05E00] sm:w-auto"
              >
                {loading
                  ? "Creating account..."
                  : "Create account"}
              </Button>

              <p className="text-sm text-gray-500">
                Already ship with Surreil?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-[#FF6A00] hover:underline"
                >
                  Log in
                </Link>
              </p>

            </div>

          </form>

        </section>

      </main>
    </AuthLayout>
  );
}
