export type AccountType = "Personal" | "Business";

export type UserRole = "customer" | "admin";

export interface RegistrationInput {
  accountType: AccountType;

  firstName: string;
  lastName: string;
  email: string;
  phone: string;

  dateOfBirth?: string;
  trn?: string;

  businessName?: string;
  businessRegistration?: string;
  primaryContactName?: string;
  primaryContactEmail?: string;
  primaryContactPhone?: string;
  businessEmail?: string;
  businessPhone?: string;
  billingContactName?: string;
  billingContactEmail?: string;
  website?: string;

  documents?: {
    type: string;
    fileName: string;
    file?: { name: string; contentType: string; dataBase64: string };
  }[];

  addressLine1: string;
  addressLine2?: string;
  parish: string;
  branch: string;

  shippingMethod: "Air" | "Sea";
  referralSource?: string;
  referralCode?: string;

  acceptedTerms: boolean;
}

export interface RegisteredCustomer
  extends RegistrationInput {
  id: string;
  mailboxId: string;
  registeredAt: string;
  emailVerified: boolean;
  demoAccount?: boolean;
  status:
    | "Active"
    | "Pending Verification"
    | "Suspended";
}

export interface AuthSession {
  userId: string;
  email: string;
  role: UserRole;
  mailboxId?: string;
}
export interface ApiAuthSession extends AuthSession {
  token: string;
}
