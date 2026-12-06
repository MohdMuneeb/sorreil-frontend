export interface CustomerProfile {
  customerId: string;
  mailboxId: string;

  firstName: string;
  lastName: string;

  email: string;
  phone: string;

  trn: string;
  dateOfBirth: string;

  accountType: 'Personal' | 'Business';

  branch: string;
  address: string;
  parish: string;
  country: string;

  status: 'Active' | 'Inactive';
}

export type EditableProfile = Pick<
  CustomerProfile,
  | 'firstName'
  | 'lastName'
  | 'email'
  | 'phone'
  | 'trn'
  | 'dateOfBirth'
  | 'address'
  | 'parish'
>;

export interface ProfileChange {
  id: string;
  customerId: string;
  field: keyof EditableProfile;
  previousValue: string;
  newValue: string;
  changedAt: string;
  changedBy: string;
}