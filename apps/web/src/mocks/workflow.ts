import { DEFAULT_BRANCHES, PACKAGE_STATUS_LABELS, type PackageStatus } from '@surreil/shared';
import { getActiveCustomer } from '@/features/customer-access/demoStore';
import { estimateDemoFreight } from '@/app/(public)/rates/sampleRates';
import { staffAccounts, packages } from './fixtures';

type Event = { status: PackageStatus; at: string; location: string; by: string };
export type WorkflowPackage = {
  id: string;
  barcode: string;
  merchant: string;
  description: string;
  quantity: number;
  carrier: string;
  notes: string;
  valueCents: number;
  currency: 'USD';
  grams: number;
  status: PackageStatus;
  updatedAt: string;
  warehouseId: string;
  invoice: { bytes: number };
  customerId: string;
  customerName: string;
  mailbox: string;
  branch: string;
  mode: 'Air' | 'Sea';
  events: Event[];
  manifest?: string;
  measurements?: { grams: number; cm: number[]; condition: string; notes: string };
  bill?: { id: string; cents: number; currency: 'JMD'; postedAt: string; paidAt?: string };
  notices: { id: string; text: string; at: string; read: boolean }[];
};
type Intake = {
  mailbox: string;
  grams: number;
  cm: number[];
  mode: string;
  condition: string;
  notes: string;
};

const key = 'surreil-workflow-v1';
export const workflowChanged = 'surreil-workflow-changed';
function read(): WorkflowPackage[] {
  return JSON.parse(localStorage.getItem(key) ?? '[]') as WorkflowPackage[];
}
function save(rows: WorkflowPackage[]) {
  localStorage.setItem(key, JSON.stringify(rows));
  window.dispatchEvent(new globalThis.Event(workflowChanged));
}

function customer() {
  const profile = getActiveCustomer();
  if (!profile) throw new Error('Log in to continue.');
  return profile;
}

export function customerWorkflow() {
  const id = customer().id;
  return read().filter((row) => row.customerId === id);
}

export function staffWorkflow(staffId: string) {
  const staff = staffAccounts.find(({ id }) => id === staffId);
  if (
    !staff ||
    !staff.permissions.some(
      (grant) => grant === 'demo.packages.view' || grant === 'demo.billing.view',
    )
  ) {
    throw new Error('Access denied.');
  }
  return read().filter(
    (row) =>
      staff.scope === 'all' ||
      (staff.scope === 'florida'
        ? !row.events.some(({ status }) => status === 'DISPATCHED_FL')
        : row.branch === staff.scope),
  );
}

function attachments(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('surreil-demo-files', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('invoices');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function invoiceFile(id: string, file?: File): Promise<Blob | undefined> {
  const db = await attachments();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction('invoices', file ? 'readwrite' : 'readonly');
      const store = transaction.objectStore('invoices');
      const request = file ? store.put(file, id) : store.get(id);
      transaction.oncomplete = () => resolve(file ? undefined : request.result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
}

export async function openWorkflowInvoice(id: string, staffId?: string) {
  const rows = staffId ? staffWorkflow(staffId) : customerWorkflow();
  if (!rows.some((row) => row.id === id)) throw new Error('Package not found.');
  const file = await invoiceFile(id);
  if (!file) throw new Error('Invoice attachment unavailable.');
  const link = document.createElement('a');
  const url = URL.createObjectURL(file);
  link.href = url;
  link.download = file instanceof File ? file.name : 'demo-invoice';
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function notify(row: WorkflowPackage, text: string, at: string) {
  row.notices.push({ id: crypto.randomUUID(), text, at, read: false });
}

function advance(row: WorkflowPackage, status: PackageStatus, location: string, by: string) {
  const at = new Date().toISOString();
  row.status = status;
  row.updatedAt = at;
  row.events.push({ status, at, location, by });
  notify(row, PACKAGE_STATUS_LABELS[status], at);
}

type Draft = Pick<
  WorkflowPackage,
  | 'barcode'
  | 'merchant'
  | 'description'
  | 'quantity'
  | 'carrier'
  | 'notes'
  | 'valueCents'
  | 'currency'
  | 'grams'
  | 'warehouseId'
>;
export async function submitWorkflow(draft: Draft, file: File) {
  const profile = customer();
  const normalize = (code: string) => code.toUpperCase().replace(/[ ._-]/g, '');
  const checkDuplicate = () => {
    if (
      [...read(), ...packages].some(
        ({ barcode }) => normalize(barcode) === normalize(draft.barcode),
      )
    ) {
      throw new Error('This tracking number is already registered.');
    }
  };
  checkDuplicate();
  const id = 'PA-' + crypto.randomUUID();
  await invoiceFile(id, file);
  if (customer().id !== profile.id) throw new Error('Customer session changed.');
  checkDuplicate();
  const row: WorkflowPackage = {
    ...draft,
    id,
    customerId: profile.id,
    customerName: profile.name,
    mailbox: profile.mailbox,
    branch: DEFAULT_BRANCHES.find(({ name }) => name === profile.branch)?.code ?? '',
    mode: profile.mode,
    invoice: { bytes: file.size },
    updatedAt: '',
    status: 'PKG_REGISTERED',
    events: [],
    notices: [],
  };
  advance(row, 'PKG_REGISTERED', 'Customer portal', profile.name);
  save([row, ...read()]);
}

const actions = {
  dispatch: { from: 'RCVD_FL_WAREHOUSE', role: 'warehouse', label: 'Assign manifest and dispatch' },
  arrive: { from: 'DISPATCHED_FL', role: 'sorting', label: 'Record Jamaica arrival' },
  clear: { from: 'ARRIVED_JM_PORT', role: 'sorting', label: 'Confirm simulated customs clearance' },
  sort: { from: 'CUSTOMS_CLEARING', role: 'sorting', label: 'Confirm sorting scan' },
  approve: {
    from: 'RCVD_JM_SORTING',
    role: 'logistics',
    label: 'Approve reconciliation for billing',
  },
  post: { from: 'BILLING_PENDING_APPROVAL', role: 'admin', label: 'Post demo invoice' },
} as const;
type Action = keyof typeof actions;

export function workflowActions(row: WorkflowPackage, staffId: string) {
  return (Object.keys(actions) as Action[])
    .filter((action) => actions[action].from === row.status && actions[action].role === staffId)
    .map((action) => ({ action, label: actions[action].label }));
}

export function updateWorkflow(
  staffId: string,
  id: string,
  action: Action | 'receive',
  intake?: Intake,
) {
  const staff = staffAccounts.find(({ id }) => id === staffId);
  if (!staff || !staffWorkflow(staffId).some((row) => row.id === id))
    throw new Error('Package not available to this role.');
  const rows = read();
  const row = rows.find((item) => item.id === id);
  if (!row) throw new Error('Package not found.');
  if (action === 'receive') {
    if (staffId !== 'warehouse' || row.status !== 'PKG_REGISTERED')
      throw new Error('Intake is unavailable or already recorded.');
    if (!intake || intake.mailbox.trim().toUpperCase() !== row.mailbox)
      throw new Error('Mailbox ID does not match.');
    if (
      !Number.isSafeInteger(intake.grams) ||
      intake.grams <= 0 ||
      intake.cm.length !== 3 ||
      intake.cm.some((value) => !Number.isFinite(value) || value <= 0) ||
      (intake.mode !== 'Air' && intake.mode !== 'Sea') ||
      !['Good', 'Damaged', 'Resealed'].includes(intake.condition)
    )
      throw new Error('Enter valid measurements and package condition.');
    row.mode = intake.mode;
    row.measurements = {
      grams: intake.grams,
      cm: intake.cm,
      condition: intake.condition,
      notes: intake.notes,
    };
    advance(row, 'RCVD_FL_WAREHOUSE', 'Florida warehouse', staff.name);
  } else {
    if (!workflowActions(row, staffId).some((item) => item.action === action))
      throw new Error('Action unavailable for this role or stage.');
    switch (action) {
      case 'dispatch':
        row.manifest =
          'MAN-' +
          row.mode.toUpperCase() +
          '-' +
          new Date().getUTCFullYear() +
          '-' +
          String(rows.filter((item) => item.manifest).length + 1).padStart(4, '0');
        advance(row, 'MANIFEST_ASSIGNED', 'Florida warehouse', staff.name);
        advance(row, 'PACKED_VERIFIED', 'Florida warehouse', staff.name);
        advance(row, 'DISPATCHED_FL', 'Florida warehouse', staff.name);
        break;
      case 'arrive':
        advance(row, 'ARRIVED_JM_PORT', 'Jamaica port', staff.name);
        break;
      case 'clear':
        advance(row, 'CUSTOMS_CLEARING', 'Jamaica port', staff.name);
        break;
      case 'sort':
        advance(row, 'RCVD_JM_SORTING', 'Jamaica sorting centre', staff.name);
        break;
      case 'approve':
        advance(row, 'BILLING_PENDING_APPROVAL', 'Jamaica sorting centre', staff.name);
        break;
      case 'post': {
        const quote = estimateDemoFreight({
          weight: (row.measurements?.grams ?? 0) / 1000,
          unit: 'kg',
          method: row.mode,
        });
        if (!quote) throw new Error('This weight is outside the configured demo rates.');
        row.bill = {
          id:
            'INV-' +
            new Date().getUTCFullYear() +
            '-' +
            String(rows.filter((item) => item.bill).length + 1).padStart(4, '0'),
          cents: quote.amountCents,
          currency: 'JMD',
          postedAt: new Date().toISOString(),
        };
        advance(row, 'INVOICE_POSTED', 'Billing', staff.name);
        break;
      }
    }
  }
  save(rows);
}

export function markWorkflowNotice(packageId: string, noticeId: string) {
  const owned = customerWorkflow().some(({ id }) => id === packageId);
  if (!owned) throw new Error('Notification not found.');
  const rows = read();
  const notice = rows.find(({ id }) => id === packageId)?.notices.find(({ id }) => id === noticeId);
  if (notice) {
    notice.read = true;
    save(rows);
  }
}

export function payWorkflow(id: string) {
  if (!customerWorkflow().some((row) => row.id === id && row.bill))
    throw new Error('Invoice not found.');
  const rows = read();
  const row = rows.find((item) => item.id === id);
  if (!row?.bill || row.bill.paidAt) return;
  row.bill.paidAt = new Date().toISOString();
  notify(row, 'Simulated payment successful', row.bill.paidAt);
  save(rows);
}
