import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Store, User, Lock, Bell, Shield } from 'lucide-react';
import api from '../api/index.js';
import { useAuth } from '../context/AuthContext';
import { isValidGST, gstStateCode } from '../utils/gstHelper';
import toast from 'react-hot-toast';

const INDIAN_STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh',
  'Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka',
  'Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram',
  'Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana',
  'Tripura','Uttar Pradesh','Uttarakhand','West Bengal',
  'Andaman & Nicobar','Chandigarh','Delhi','Jammu & Kashmir','Lakshadweep','Puducherry',
];

const Settings = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('shop');
  const [shopLoading, setShopLoading] = useState(false);
  const [passLoading, setPassLoading] = useState(false);
  const [hasShop, setHasShop] = useState(false);
  const [gstState, setGstState] = useState('');

  // Shop profile form
  const shopForm = useForm({
    defaultValues: {
      shopName: '', ownerName: '', gstNumber: '',
      contactNumber: '', defaultGstRate: 5,
      address: { street: '', city: '', state: '', pincode: '' },
    },
  });

  // Password change form
  const passForm = useForm();

  // Load existing shop data
  useEffect(() => {
    const loadShop = async () => {
      try {
        const { data } = await api.get('/shop');
        shopForm.reset(data.shop);
        setHasShop(true);
        // Detect state from GST number
        if (data.shop.gstNumber) {
          const code = data.shop.gstNumber.substring(0, 2);
          setGstState(gstStateCode[code] || '');
        }
      } catch (err) {
        if (err.response?.status !== 404) {
          toast.error('Failed to load shop profile');
        }
      }
    };
    loadShop();
  }, []);

  // Watch GST number to show state
  const watchedGst = shopForm.watch('gstNumber');
  useEffect(() => {
    if (watchedGst && watchedGst.length >= 2) {
      const code = watchedGst.substring(0, 2);
      setGstState(gstStateCode[code] || '');
    }
  }, [watchedGst]);

  const onShopSubmit = async (formData) => {
    setShopLoading(true);
    try {
      if (hasShop) {
        await api.put('/shop', formData);
      } else {
        await api.post('/shop', formData);
        setHasShop(true);
      }
      toast.success('Shop profile saved successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save shop profile');
    } finally {
      setShopLoading(false);
    }
  };

  const onPasswordSubmit = async ({ currentPassword, newPassword, confirmPassword }) => {
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    setPassLoading(true);
    try {
      await api.put('/auth/password', { currentPassword, newPassword });
      toast.success('Password changed successfully!');
      passForm.reset();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setPassLoading(false);
    }
  };

  const TABS = [
    { id: 'shop',     label: 'Shop Profile',   icon: Store },
    { id: 'account',  label: 'Account',         icon: User },
    { id: 'security', label: 'Security',        icon: Lock },
    { id: 'gst',      label: 'GST Info',        icon: Shield },
  ];

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Settings</h2>
        <p className="text-sm text-gray-500">Manage your shop profile and account preferences</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit flex-wrap">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === id ? 'bg-white text-green-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {/* ── SHOP PROFILE TAB ── */}
      {activeTab === 'shop' && (
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-5 flex items-center gap-2">
            <Store size={18} className="text-green-600" /> Shop Profile
          </h3>

          {!hasShop && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-5 text-sm text-yellow-800">
              ⚠️ Please fill in your shop details to start using the app fully.
            </div>
          )}

          <form onSubmit={shopForm.handleSubmit(onShopSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Shop Name *</label>
                <input className="input" placeholder="Ram's Fresh Fruits"
                  {...shopForm.register('shopName', { required: 'Shop name is required' })} />
                {shopForm.formState.errors.shopName && (
                  <p className="text-red-500 text-xs mt-1">{shopForm.formState.errors.shopName.message}</p>
                )}
              </div>
              <div>
                <label className="label">Owner Name *</label>
                <input className="input" placeholder="Ram Prasad"
                  {...shopForm.register('ownerName', { required: 'Owner name is required' })} />
              </div>
              <div>
                <label className="label">
                  GST Number
                  <span className="text-xs text-gray-400 ml-2 font-normal">(15-digit GSTIN)</span>
                </label>
                <input
                  className="input uppercase"
                  placeholder="27AAPFU0939F1ZV"
                  maxLength={15}
                  {...shopForm.register('gstNumber', {
                    validate: (v) => !v || isValidGST(v) || 'Invalid GST number format',
                  })}
                />
                {shopForm.formState.errors.gstNumber && (
                  <p className="text-red-500 text-xs mt-1">{shopForm.formState.errors.gstNumber.message}</p>
                )}
                {gstState && (
                  <p className="text-green-600 text-xs mt-1">✅ State: {gstState}</p>
                )}
              </div>
              <div>
                <label className="label">Contact Number</label>
                <input className="input" placeholder="9876543210" maxLength={10}
                  {...shopForm.register('contactNumber', {
                    pattern: { value: /^[6-9]\d{9}$/, message: 'Enter a valid 10-digit mobile number' },
                  })} />
                {shopForm.formState.errors.contactNumber && (
                  <p className="text-red-500 text-xs mt-1">{shopForm.formState.errors.contactNumber.message}</p>
                )}
              </div>
              <div>
                <label className="label">Default GST Rate</label>
                <select className="input" {...shopForm.register('defaultGstRate')}>
                  {[0, 5, 12, 18, 28].map((r) => (
                    <option key={r} value={r}>{r}% {r === 5 ? '(Fresh Fruits)' : ''}</option>
                  ))}
                </select>
                <p className="text-xs text-gray-400 mt-1">Most fresh fruits attract 5% GST in India</p>
              </div>
            </div>

            {/* Address */}
            <div>
              <label className="label">Shop Address</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input className="input md:col-span-2" placeholder="Street / Area"
                  {...shopForm.register('address.street')} />
                <input className="input" placeholder="City"
                  {...shopForm.register('address.city')} />
                <select className="input" {...shopForm.register('address.state')}>
                  <option value="">Select State</option>
                  {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <input className="input" placeholder="PIN Code" maxLength={6}
                  {...shopForm.register('address.pincode', {
                    pattern: { value: /^[1-9][0-9]{5}$/, message: 'Invalid PIN code' },
                  })} />
              </div>
            </div>

            <button type="submit" disabled={shopLoading} className="btn-primary">
              {shopLoading ? 'Saving...' : (hasShop ? '✅ Update Shop Profile' : '🏪 Create Shop Profile')}
            </button>
          </form>
        </div>
      )}

      {/* ── ACCOUNT TAB ── */}
      {activeTab === 'account' && (
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-5 flex items-center gap-2">
            <User size={18} className="text-green-600" /> Account Information
          </h3>
          <div className="space-y-4 max-w-sm">
            <div>
              <label className="label">Full Name</label>
              <input className="input bg-gray-50" value={user?.name || ''} readOnly />
            </div>
            <div>
              <label className="label">Email Address</label>
              <input className="input bg-gray-50" value={user?.email || ''} readOnly />
            </div>
            <div>
              <label className="label">Role</label>
              <input className="input bg-gray-50 capitalize" value={user?.role || ''} readOnly />
            </div>
            <p className="text-xs text-gray-400">Contact support to change your name or email.</p>
          </div>
        </div>
      )}

      {/* ── SECURITY TAB ── */}
      {activeTab === 'security' && (
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-5 flex items-center gap-2">
            <Lock size={18} className="text-green-600" /> Change Password
          </h3>
          <form onSubmit={passForm.handleSubmit(onPasswordSubmit)} className="space-y-4 max-w-sm">
            <div>
              <label className="label">Current Password</label>
              <input type="password" className="input"
                {...passForm.register('currentPassword', { required: 'Required' })} />
            </div>
            <div>
              <label className="label">New Password</label>
              <input type="password" className="input" placeholder="Min 6 characters"
                {...passForm.register('newPassword', {
                  required: 'Required',
                  minLength: { value: 6, message: 'Minimum 6 characters' },
                })} />
              {passForm.formState.errors.newPassword && (
                <p className="text-red-500 text-xs mt-1">{passForm.formState.errors.newPassword.message}</p>
              )}
            </div>
            <div>
              <label className="label">Confirm New Password</label>
              <input type="password" className="input"
                {...passForm.register('confirmPassword', { required: 'Required' })} />
            </div>
            <button type="submit" disabled={passLoading} className="btn-primary">
              {passLoading ? 'Updating...' : '🔒 Change Password'}
            </button>
          </form>
        </div>
      )}

      {/* ── GST INFO TAB ── */}
      {activeTab === 'gst' && (
        <div className="space-y-4">
          <div className="card border border-orange-100 bg-orange-50">
            <h3 className="font-semibold text-orange-800 mb-4 flex items-center gap-2">
              <Shield size={18} /> GST Filing Dates & Reminders
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              {[
                { form: 'GSTR-1', due: '11th of next month', desc: 'Outward supplies (Sales) report' },
                { form: 'GSTR-3B', due: '20th of next month', desc: 'Monthly summary + tax payment' },
                { form: 'GSTR-4', due: '30th April (annual)', desc: 'For Composition scheme dealers' },
                { form: 'GSTR-9', due: '31st December', desc: 'Annual return (if turnover > ₹2Cr)' },
              ].map((g) => (
                <div key={g.form} className="bg-white rounded-xl p-4 border border-orange-100">
                  <p className="font-bold text-orange-700">{g.form}</p>
                  <p className="text-gray-500 text-xs mt-0.5">{g.desc}</p>
                  <p className="text-gray-700 mt-2">Due: <span className="font-medium">{g.due}</span></p>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-4">🍎 GST Rates for Fruits in India</h3>
            <div className="text-sm space-y-2">
              {[
                { rate: '0%', items: 'Fresh fruits (unprocessed) — Banana, Guava, Apple, Mango, etc.' },
                { rate: '5%', items: 'Dried fruits, processed / packaged fruits, fruit juices' },
                { rate: '12%', items: 'Fruit pulp, preserved fruits (canned/bottled)' },
                { rate: '18%', items: 'Fruit squashes, syrups, concentrated juices' },
              ].map((r) => (
                <div key={r.rate} className="flex gap-3 p-2 rounded-lg hover:bg-gray-50">
                  <span className="font-bold text-green-700 w-10 flex-shrink-0">{r.rate}</span>
                  <span className="text-gray-600">{r.items}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-4 border-t border-gray-100 pt-3">
              ⚠️ GST rates may change. Always verify with the latest GST council notifications or consult your CA.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
