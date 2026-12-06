import { api } from "@/lib/api";
import { getAdminToken } from "./auth.api";

import type {
  AdminProfile,
  EditableAdminProfile,
} from "@/types/adminProfile";

export const ADMIN_PROFILE_EVENT =
  "sorreil:admin-profile-updated";

function requireToken() {
  const token = getAdminToken();

  if (!token) {
    throw new Error("Please log in again.");
  }

  return token;
}

export async function getAdminProfile(): Promise<AdminProfile> {
  return api<AdminProfile>("/admin/profile", {
    token: requireToken(),
  });
}

export async function updateAdminProfile(
  input: EditableAdminProfile
): Promise<AdminProfile> {
  const profile = await api<AdminProfile>(
    "/admin/profile",
    {
      method: "PATCH",
      token: requireToken(),
      body: {
        firstName: input.firstName.trim(),
        lastName: input.lastName.trim(),
        email: input.email.trim().toLowerCase(),
        phone: input.phone.trim(),
      },
    }
  );

  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new Event(ADMIN_PROFILE_EVENT)
    );
  }

  return profile;
}