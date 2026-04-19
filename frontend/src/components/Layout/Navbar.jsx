import React from 'react';
import { Menu, Bell } from 'lucide-react';
import { useLocation } from 'react-router-dom';

// Map routes to page titles
const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/income': 'Income & Sales',
  '/expenses': 'Expenses',
  '/reports': 'Reports & GST',
  '/settings': 'Settings',
};

// GST filing reminder — GSTR-1 due 11th, GSTR-3B due 20th of each month
const getGSTReminder = () => {
  const today = new Date().getDate();
  if (today >= 8 && today <= 11) return 'GSTR-1 filing due on the 11th!';
  if (today >= 17 && today <= 20) return 'GSTR-3B filing due on the 20th!';
  return null;
};

const Navbar = ({ onMenuClick }) => {
  const location = useLocation();
  const title = PAGE_TITLES[location.pathname] || 'Smart Fruit Shop';
  const reminder = getGSTReminder();

  return (
    <header className="bg-white border-b border-gray-200 px-4 md:px-6 py-4 flex items-center gap-4">
      {/* Hamburger menu — mobile only */}
      <button
        onClick={onMenuClick}
        className="lg:hidden p-1.5 rounded-lg hover:bg-gray-100 text-gray-600"
      >
        <Menu size={22} />
      </button>

      <h1 className="text-lg font-semibold text-gray-900 flex-1">{title}</h1>

      {/* GST filing reminder notification */}
      {reminder && (
        <div className="hidden md:flex items-center gap-2 bg-orange-50 border border-orange-200 text-orange-700 text-xs px-3 py-1.5 rounded-lg">
          <Bell size={14} />
          {reminder}
        </div>
      )}

      {/* Current date display */}
      <div className="text-xs text-gray-500 hidden sm:block">
        {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
      </div>
    </header>
  );
};

export default Navbar;
