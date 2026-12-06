export interface AdminProfile {
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
  department: string;
  location: string;
  status: 'Active' | 'Inactive';
}

export type EditableAdminProfile = Pick<
  AdminProfile,
  'firstName' | 'lastName' | 'email' | 'phone'
>;