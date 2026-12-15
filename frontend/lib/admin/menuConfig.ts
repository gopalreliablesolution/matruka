import {
  LayoutDashboard,
  Calendar,
  Stethoscope,
  Sparkles,
  Building2,
  FileText,
  Video,
  Image as ImageIcon,
  MessageSquareQuote,
  HelpCircle,
  Globe,
  Settings,
  Users,
  ShieldCheck,
  LucideIcon,
} from 'lucide-react';

export interface SubLink {
  name: string;
  href: string;
  query?: string;
  superAdminOnly?: boolean;
}

export interface SidebarItem {
  name: string;
  href?: string;
  icon: LucideIcon;
  subLinks?: SubLink[];
  superAdminOnly?: boolean;
}

export const menuItems: SidebarItem[] = [
  {
    name: 'Dashboard',
    href: '/admin',
    icon: LayoutDashboard,
  },
  {
    name: 'Enquiries & Reviews',
    icon: Calendar,
    subLinks: [
      { name: 'Appointments & Leads', href: '/admin/appointments' },
      { name: 'Newsletter Subscribers', href: '/admin/newsletter' },
      { name: 'Patient Reviews', href: '/admin/testimonials' },
    ],
  },
  {
    name: 'Hospital & Clinical',
    icon: Stethoscope,
    subLinks: [
      { name: 'Doctors & Credentials', href: '/admin/doctors' },
      { name: '14 Core Specialities', href: '/admin/services' },
      { name: 'Facilities & OT', href: '/admin/facilities' },
      { name: 'Hospital Locations', href: '/admin/hospital-locations' },
    ],
  },
  {
    name: 'Pages & Navigation',
    icon: Globe,
    subLinks: [
      { name: 'Homepage Builder', href: '/admin/homepage' },
      { name: 'Pages & Policy', href: '/admin/pages' },
      { name: 'Header & Footer Menus', href: '/admin/menus' },
    ],
  },
  {
    name: 'Media & Content',
    icon: FileText,
    subLinks: [
      { name: 'Banners & Hero Sliders', href: '/admin/banners' },
      { name: 'Video Showcase (YouTube)', href: '/admin/videos' },
      { name: 'Photo Gallery & Rooms', href: '/admin/gallery' },
      { name: 'Pregnancy Blogs & Guides', href: '/admin/blogs' },
      { name: 'Patient Clinical FAQs', href: '/admin/faqs' },
      { name: 'Local Media Library', href: '/admin/media' },
    ],
  },
  {
    name: 'Settings & Security',
    icon: ShieldCheck,
    subLinks: [
      { name: 'Hospital Settings & Hours', href: '/admin/settings' },
      { name: 'Pop-up Modal Setting', href: '/admin/settings?tab=popup' },
      { name: 'Admin Users & Roles', href: '/admin/users', superAdminOnly: true },
      { name: 'Activity Audit Logs', href: '/admin/activity-logs' },
      // { name: 'Database Backup & Health', href: '/admin/backup' },
    ],
  },
];
