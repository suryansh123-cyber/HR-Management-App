import {
    LayoutDashboard,
    Calendar,
    FileText,
    Users,
    ClipboardList,
    Bell,
    CheckSquare
} from 'lucide-react';

export const NAV_ITEMS = {
    EMPLOYEE: [
        { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { label: 'Tasks', path: '/tasks', icon: CheckSquare },
        { label: 'Leave Management', path: '/leave', icon: Calendar },
        { label: 'Documents', path: '/documents', icon: FileText },
        { label: 'Notifications', path: '/notifications', icon: Bell },
    ],
    OWNER: [
        { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { label: 'Manage Employees', path: '/manage-employees', icon: Users },
        { label: 'Assign Tasks', path: '/tasks', icon: CheckSquare },
        { label: 'Leave Requests', path: '/leave-requests', icon: ClipboardList },
        { label: 'Employee Documents', path: '/documents', icon: FileText },
        { label: 'Notifications', path: '/notifications', icon: Bell },
    ]
};
