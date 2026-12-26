export interface NavItem {
  label: string;
  path: string;
  icon: string;
  badge?: number;
  children?: NavItem[];
  roles?: string[];
}

export interface NavGroup {
  group: string;
  items: NavItem[];
}

export const NAVIGATION: NavGroup[] = [
  {
    group: 'Overview',
    items: [
      { label: 'Dashboard', path: '/dashboard', icon: 'LayoutDashboard' },
      { label: 'Live Operations', path: '/operations/live', icon: 'Radio', badge: 234 },
      { label: 'Analytics', path: '/analytics', icon: 'BarChart3' },
    ],
  },
  {
    group: 'Users',
    items: [
      { label: 'Customers', path: '/customers', icon: 'Users' },
      { label: 'Service Providers', path: '/providers', icon: 'Wrench' },
      { label: 'Verification Queue', path: '/providers/verification', icon: 'ShieldCheck', badge: 67 },
    ],
  },
  {
    group: 'Operations',
    items: [
      { label: 'Service Requests', path: '/requests', icon: 'FileText', badge: 234 },
      { label: 'Jobs', path: '/jobs', icon: 'Briefcase' },
      { label: 'Towing', path: '/towing', icon: 'Truck' },
      { label: 'Not Sure Queue', path: '/not-sure', icon: 'HelpCircle' },
      { label: 'Disputes', path: '/disputes', icon: 'AlertTriangle', badge: 29 },
    ],
  },
  {
    group: 'Finance',
    items: [
      { label: 'Payments', path: '/finance/payments', icon: 'CreditCard' },
      { label: 'Provider Payouts', path: '/finance/payouts', icon: 'Wallet' },
      { label: 'Refunds', path: '/finance/refunds', icon: 'RefreshCw', badge: 18 },
      { label: 'Commission', path: '/finance/commission', icon: 'Percent' },
    ],
  },
  {
    group: 'Platform',
    items: [
      { label: 'Vehicles', path: '/vehicles', icon: 'Car' },
      { label: 'Ratings & Reviews', path: '/reviews', icon: 'Star' },
      { label: 'Notifications', path: '/notifications', icon: 'Bell' },
      { label: 'Support Tickets', path: '/support', icon: 'HeadphonesIcon' },
      { label: 'Promotions', path: '/promotions', icon: 'Tag' },
    ],
  },
  {
    group: 'Administration',
    items: [
      { label: 'Admin Users', path: '/admin-users', icon: 'UserCog', roles: ['super_admin'] },
      { label: 'Audit Log', path: '/audit', icon: 'ScrollText' },
      { label: 'Settings', path: '/settings', icon: 'Settings', roles: ['super_admin'] },
      { label: 'API Docs', path: '/api-docs', icon: 'BookOpen', roles: ['super_admin'] },
    ],
  },
];
