import { api, downloadAttachment } from "@/lib/api";
import { getCustomerToken } from "./auth.api";

import type {
  CustomerProfile,
  EditableProfile,
  ProfileChange,
} from "@/types/customerProfile";

export const PROFILE_EVENT = "sorreil:profile-updated";

function requireToken() {
  const token = getCustomerToken();

  if (!token) {
    throw new Error("Please log in as a customer.");
  }

  return token;
}

export async function getCustomerProfile(): Promise<CustomerProfile> {
  return api<CustomerProfile>(
    "/customer/profile",
    {
      token: requireToken(),
    }
  );
}

export async function getProfileChangeHistory(): Promise<ProfileChange[]> {
  return api<ProfileChange[]>(
    "/customer/profile/history",
    {
      token: requireToken(),
    }
  );
}

export async function updateCustomerProfile(
  input: EditableProfile
): Promise<CustomerProfile> {
  const profile = await api<CustomerProfile>(
    "/customer/profile",
    {
      method: "PATCH",
      token: requireToken(),
      body: {
        firstName: input.firstName.trim(),
        lastName: input.lastName.trim(),
        email: input.email.trim().toLowerCase(),
        phone: input.phone.trim(),
        trn: input.trn.replace(/[\s-]/g, ""),
        dateOfBirth: input.dateOfBirth,
        address: input.address.trim(),
        parish: input.parish.trim(),
      },
    }
  );

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(PROFILE_EVENT));
  }

  return profile;
}
export interface SmartMailbox {
  mailboxId: string;
  recipient: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  demo?: boolean;
}

export function getSmartMailbox(): Promise<SmartMailbox> {
  return api<SmartMailbox>("/customer/mailbox", { token: requireToken() });
}

type CustomerDocument = { id: string; name: string; category: string; url: string };

export function listCustomerDocuments() {
  return api<CustomerDocument[]>("/customer/documents", { token: requireToken() });
}

export function downloadCustomerDocument(document: CustomerDocument) {
  return downloadAttachment(document.url, document.name, requireToken());
}
