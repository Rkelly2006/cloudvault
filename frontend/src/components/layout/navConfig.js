import {
  LayoutDashboard,
  FolderOpen,
  FileText,
  Image as ImageIcon,
  Video,
  Music,
  Boxes,
  Share2,
  Star,
  Trash2,
} from 'lucide-react';

/**
 * Primary navigation. The category entries map onto the labels the ML service
 * assigns at upload time (see ml-service/app/services/classifier.py), so these
 * are real filters over classified files rather than static links.
 */
export const primaryLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/files', label: 'All Files', icon: FolderOpen, end: true },
  { to: '/files/category/document', label: 'Documents', icon: FileText },
  { to: '/files/category/image', label: 'Images', icon: ImageIcon },
  { to: '/files/category/video', label: 'Video', icon: Video },
  { to: '/files/category/audio', label: 'Audio', icon: Music },
  { to: '/files/category/other', label: 'Others', icon: Boxes },
];

export const libraryLinks = [
  { to: '/shared', label: 'Shared', icon: Share2 },
  { to: '/starred', label: 'Starred', icon: Star },
  { to: '/trash', label: 'Trash', icon: Trash2 },
];
