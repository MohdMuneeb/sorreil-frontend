// Temporary M0 grants for review against the SRS RBAC matrix when M1 contracts land.
export type Permission =
  | 'demo.packages.view'
  | 'packages.receive'
  | 'demo.packages.bulk'
  | 'demo.sorting.scan'
  | 'demo.manifests.view'
  | 'demo.jamaica.view'
  | 'demo.branch.view'
  | 'demo.billing.view'
  | 'demo.customers.view'
  | 'demo.settings.view';

export function hasPermission(
  session: { permissions: readonly Permission[] } | null,
  permission: Permission,
) {
  return session?.permissions.includes(permission) ?? false;
}
