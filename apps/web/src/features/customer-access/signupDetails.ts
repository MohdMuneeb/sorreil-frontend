import { DEFAULT_BRANCHES } from '@surreil/shared';
import { passwordMinLength } from './demoAccounts';

export type AccountType = 'Personal' | 'Business';
export type ShippingMode = 'Air' | 'Sea';

export function readText(data: FormData, name: string) {
  const value = data.get(name);
  return typeof value === 'string' ? value.trim() : '';
}

export function readPassword(data: FormData) {
  const password = data.get('password');
  if (typeof password !== 'string' || password.trim().length < passwordMinLength) {
    throw new Error('Use a sample password with at least 8 characters.');
  }
  if (password !== data.get('confirm-password')) throw new Error('The passwords must match.');
  return password;
}

function isAdult(value: string, today: Date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(value + 'T00:00:00Z');
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() + 1 !== month ||
    date.getUTCDate() !== day
  )
    return false;

  const jamaicaDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Jamaica',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(today);
  const get = (type: 'year' | 'month' | 'day') =>
    Number(jamaicaDate.find((part) => part.type === type)?.value);
  const age = get('year') - year;
  return (
    age > 18 ||
    (age === 18 && (get('month') > month || (get('month') === month && get('day') >= day)))
  );
}

export function readSignupDetails(data: FormData, type: AccountType, today = new Date()) {
  const text = (name: string) => readText(data, name);
  const password = readPassword(data);
  const branch = DEFAULT_BRANCHES.find(({ name }) => name === text('branch'));
  const mode = text('mode');
  if (!branch || (mode !== 'Air' && mode !== 'Sea') || !data.has('accept-terms')) {
    throw new Error('Choose a branch and shipping method, and acknowledge the preview terms.');
  }

  const personal = type === 'Personal';
  const required = personal
    ? ['first-name', 'last-name', 'email', 'phone']
    : [
        'business-name',
        'registration',
        'primary-name',
        'primary-email',
        'primary-phone',
        'business-email',
        'business-phone',
      ];
  if ([...required, 'address-1', 'parish'].some((field) => !text(field))) {
    throw new Error('Complete all required account and address fields.');
  }
  if (personal && (!isAdult(text('birth-date'), today) || !/^\d{9}$/.test(text('trn')))) {
    throw new Error('Use a sample date of birth for someone aged 18 or over and a nine-digit TRN.');
  }

  const documents = data
    .getAll('documents')
    .filter((value): value is File => value instanceof File && Boolean(value.name));
  if (
    documents.some(
      ({ name, type }) =>
        !/\.(pdf|jpe?g|png)$/i.test(name) ||
        (type && !['application/pdf', 'image/jpeg', 'image/png'].includes(type)),
    )
  )
    throw new Error('Choose PDF, JPG or PNG files for business documents.');

  return {
    password,
    profile: {
      type,
      name: personal ? [text('first-name'), text('last-name')].join(' ') : text('business-name'),
      email: text(personal ? 'email' : 'business-email').toLowerCase(),
      branch: branch.name,
      branchCode: branch.code,
      mode: mode as ShippingMode,
      parish: text('parish'),
      address1: text('address-1'),
      address2: text('address-2'),
      phone: text(personal ? 'phone' : 'business-phone'),
      contactEmail: personal ? undefined : text('primary-email'),
      contactPhone: personal ? undefined : text('primary-phone'),
      billingEmail: personal ? undefined : text('billing-email') || text('primary-email'),
      referralSource: text('referral-source'),
      referralCode: text('referral-code'),
      maskedTrn: personal ? 'Hidden in demo' : undefined,
      contactName: personal ? undefined : text('primary-name'),
      billingContact: personal ? undefined : text('billing-name') || text('primary-name'),
      documentCount: personal ? undefined : documents.length,
    },
  };
}
