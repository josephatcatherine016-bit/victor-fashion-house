import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Plus,
  Search,
  Settings,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { supabase, isSupabaseClientConfigured } from '../../lib/supabase';
import { useSiteData } from '../../context/SiteDataContext';
import {
  COLLECTION_CATEGORIES,
  GALLERY_CATEGORIES,
  OFFICIAL_LOGO_PATH,
  buildWhatsAppLink,
} from '../../lib/defaults';
import {
  CollectionItem,
  GalleryItem,
  OrderRecord,
  OrderStatus,
  WebsiteSettingsMap,
} from '../../types/database';
import { SafeImage } from '../../components/SafeImage';
import { usePageMeta } from '../../lib/usePageMeta';

type DashboardTab =
  | 'overview'
  | 'collections'
  | 'gallery'
  | 'orders'
  | 'content'
  | 'settings';

const ORDER_STATUSES: OrderStatus[] = [
  'New',
  'Pending',
  'In Progress',
  'Completed',
  'Cancelled',
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const { settings, refreshPublicData } = useSiteData();

  usePageMeta('Admin Dashboard', 'Victor Fashion Empire management dashboard.');

  const [authReady, setAuthReady] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [contentForm, setContentForm] = useState<WebsiteSettingsMap>(settings);
  const [loadingData, setLoadingData] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // Collections Modal State
  const [editingCollection, setEditingCollection] = useState<Partial<CollectionItem> | null>(
    null
  );
  const [collectionFile, setCollectionFile] = useState<File | null>(null);
  const [savingCollection, setSavingCollection] = useState(false);

  // Gallery Upload & Edit State
  const [galleryUploadFiles, setGalleryUploadFiles] = useState<File[]>([]);
  const [galleryTitle, setGalleryTitle] = useState('');
  const [galleryDescription, setGalleryDescription] = useState('');
  const [galleryCategory, setGalleryCategory] = useState<string>(GALLERY_CATEGORIES[0]);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [editingGallery, setEditingGallery] = useState<GalleryItem | null>(null);

  // Orders Filters & Details
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('All');
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);

  // Settings & Password State
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);

  const notify = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 5000);
  };

  const loadDashboardData = useCallback(async () => {
    if (!supabase) return;
    setLoadingData(true);
    try {
      const [colRes, galRes, ordRes, setRes] = await Promise.all([
        supabase.from('collections').select('*').order('display_order', { ascending: true }),
        supabase.from('gallery').select('*').order('created_at', { ascending: false }),
        supabase.from('orders').select('*').order('created_at', { ascending: false }),
        supabase.from('website_settings').select('setting_key, setting_value'),
      ]);

      if (colRes.error) throw colRes.error;
      if (galRes.error) throw galRes.error;
      if (ordRes.error) throw ordRes.error;

      setCollections((colRes.data || []) as CollectionItem[]);
      setGallery((galRes.data || []) as GalleryItem[]);
      setOrders((ordRes.data || []) as OrderRecord[]);

      if (!setRes.error && setRes.data) {
        const merged = { ...settings };
        for (const row of setRes.data) {
          if (row.setting_key in merged && typeof row.setting_value === 'string') {
            (merged as Record<string, string>)[row.setting_key] = row.setting_value;
          }
        }
        setContentForm(merged);
      }
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load dashboard data.');
    } finally {
      setLoadingData(false);
    }
  }, [settings]);

  // Verify admin auth on mount
  useEffect(() => {
    let active = true;
    async function verifyAccess() {
      if (!supabase || !isSupabaseClientConfigured) {
        navigate('/admin/login', { replace: true });
        return;
      }

      const { data } = await supabase.auth.getSession();
      const session = data.session;
      if (!session?.access_token) {
        navigate('/admin/login', { replace: true });
        return;
      }

      try {
        const res = await fetch('/api/admin/verify', {
          method: 'POST',
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        if (!res.ok) {
          await supabase.auth.signOut();
          navigate('/admin/login', { replace: true });
          return;
        }
        const info = await res.json();
        if (active) {
          setAccessToken(session.access_token);
          setAdminEmail(info.email || session.user.email || '');
          setAuthReady(true);
          void loadDashboardData();
        }
      } catch {
        navigate('/admin/login', { replace: true });
      }
    }

    void verifyAccess();
    return () => {
      active = false;
    };
  }, [navigate, loadDashboardData]);

  const uploadAdminImage = async (file: File, folder: 'collections' | 'gallery' | 'branding') => {
    if (!supabase) throw new Error('Supabase client is not configured.');
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token || accessToken;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    const payload = await res.json();
    if (!res.ok) {
      throw new Error(payload.error || 'Image upload failed.');
    }
    return payload.publicUrl as string;
  };

  // Overview stats (100% real database counts)
  const stats = useMemo(() => {
    return {
      totalOrders: orders.length,
      newOrders: orders.filter((o) => o.status === 'New').length,
      pendingOrders: orders.filter((o) => o.status === 'Pending').length,
      completedOrders: orders.filter((o) => o.status === 'Completed').length,
      totalCollections: collections.length,
      totalGallery: gallery.length,
    };
  }, [orders, collections, gallery]);

  const filteredOrders = useMemo(() => {
    return orders.filter((ord) => {
      const matchesStatus = orderStatusFilter === 'All' || ord.status === orderStatusFilter;
      const q = orderSearch.trim().toLowerCase();
      const matchesQuery =
        !q ||
        ord.customer_name.toLowerCase().includes(q) ||
        ord.order_reference.toLowerCase().includes(q) ||
        ord.outfit_category.toLowerCase().includes(q) ||
        ord.phone.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [orders, orderStatusFilter, orderSearch]);

  // Handlers: Collections
  const handleSaveCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !editingCollection) return;

    const name = (editingCollection.name || '').trim();
    const description = (editingCollection.description || '').trim();
    const category = (editingCollection.category || COLLECTION_CATEGORIES[0]).trim();
    if (!name || !description) {
      notify('error', 'Collection name and description are required.');
      return;
    }

    setSavingCollection(true);
    try {
      let imageUrl = editingCollection.image_url || null;
      if (collectionFile) {
        imageUrl = await uploadAdminImage(collectionFile, 'collections');
      }

      const payload = {
        name,
        slug: editingCollection.slug || `${slugify(name)}-${Date.now().toString().slice(-4)}`,
        description,
        category,
        price: editingCollection.price?.trim() || null,
        image_url: imageUrl,
        is_featured: Boolean(editingCollection.is_featured),
        is_active: editingCollection.is_active !== false,
        display_order: Number(editingCollection.display_order || 0),
      };

      if (editingCollection.id) {
        const { error } = await supabase
          .from('collections')
          .update(payload)
          .eq('id', editingCollection.id);
        if (error) throw error;
        notify('success', 'Collection updated successfully.');
      } else {
        const { error } = await supabase.from('collections').insert(payload);
        if (error) throw error;
        notify('success', 'New collection added.');
      }

      setEditingCollection(null);
      setCollectionFile(null);
      await loadDashboardData();
      await refreshPublicData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save collection.');
    } finally {
      setSavingCollection(false);
    }
  };

  const handleToggleCollectionVisibility = async (col: CollectionItem) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('collections')
      .update({ is_active: !col.is_active })
      .eq('id', col.id);
    if (error) {
      notify('error', error.message);
      return;
    }
    notify('success', `${col.name} is now ${!col.is_active ? 'visible' : 'hidden'}.`);
    await loadDashboardData();
    await refreshPublicData();
  };

  const handleDeleteCollection = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('collections').delete().eq('id', id);
    if (error) {
      notify('error', error.message);
      return;
    }
    notify('success', 'Collection deleted.');
    await loadDashboardData();
    await refreshPublicData();
  };

  // Handlers: Gallery
  const handleGalleryUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || galleryUploadFiles.length === 0) {
      notify('error', 'Please select one or more image files to upload.');
      return;
    }

    setUploadingGallery(true);
    try {
      for (let i = 0; i < galleryUploadFiles.length; i++) {
        const file = galleryUploadFiles[i];
        const publicUrl = await uploadAdminImage(file, 'gallery');
        const baseTitle =
          galleryTitle.trim() || file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
        const finalTitle =
          galleryUploadFiles.length > 1 ? `${baseTitle} (${i + 1})` : baseTitle;

        const { error } = await supabase.from('gallery').insert({
          title: finalTitle,
          description: galleryDescription.trim() || null,
          image_url: publicUrl,
          category: galleryCategory,
        });
        if (error) throw error;
      }

      notify(
        'success',
        `Uploaded ${galleryUploadFiles.length} ${
          galleryUploadFiles.length === 1 ? 'photograph' : 'photographs'
        } to gallery.`
      );
      setGalleryUploadFiles([]);
      setGalleryTitle('');
      setGalleryDescription('');
      await loadDashboardData();
      await refreshPublicData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Gallery upload failed.');
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleSaveGalleryEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !editingGallery) return;
    const { error } = await supabase
      .from('gallery')
      .update({
        title: editingGallery.title.trim(),
        description: editingGallery.description?.trim() || null,
        category: editingGallery.category,
      })
      .eq('id', editingGallery.id);

    if (error) {
      notify('error', error.message);
      return;
    }
    setEditingGallery(null);
    notify('success', 'Gallery item updated.');
    await loadDashboardData();
    await refreshPublicData();
  };

  const handleDeleteGalleryItem = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('gallery').delete().eq('id', id);
    if (error) {
      notify('error', error.message);
      return;
    }
    notify('success', 'Photograph removed from gallery.');
    await loadDashboardData();
    await refreshPublicData();
  };

  // Handlers: Orders
  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    if (!supabase) return;
    const { error } = await supabase.from('orders').update({ status }).eq('id', orderId);
    if (error) {
      notify('error', error.message);
      return;
    }
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    if (selectedOrder?.id === orderId) {
      setSelectedOrder({ ...selectedOrder, status });
    }
    notify('success', `Order status updated to ${status}.`);
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('orders').delete().eq('id', orderId);
    if (error) {
      notify('error', error.message);
      return;
    }
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    if (selectedOrder?.id === orderId) {
      setSelectedOrder(null);
    }
    notify('success', 'Order deleted.');
  };

  // Handlers: Website Content & Settings
  const handleSaveSettingsMap = async (keysToSave: (keyof WebsiteSettingsMap)[]) => {
    if (!supabase) return;
    setSavingSettings(true);
    try {
      const updatedForm = { ...contentForm };
      if (logoFile) {
        const uploadedLogo = await uploadAdminImage(logoFile, 'branding');
        updatedForm.logo_url = uploadedLogo;
        setContentForm(updatedForm);
        setLogoFile(null);
        if (!keysToSave.includes('logo_url')) {
          keysToSave.push('logo_url');
        }
      }

      const rows = keysToSave.map((key) => ({
        setting_key: key,
        setting_value: updatedForm[key],
      }));

      const { error } = await supabase
        .from('website_settings')
        .upsert(rows, { onConflict: 'setting_key' });
      if (error) throw error;

      notify('success', 'Changes saved and published to the website.');
      await refreshPublicData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    if (newPassword.length < 8) {
      notify('error', 'New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      notify('error', 'Passwords do not match.');
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      notify('error', error.message);
      return;
    }
    setNewPassword('');
    setConfirmPassword('');
    notify('success', 'Administrator password updated securely.');
  };

  const handleSignOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    navigate('/admin/login', { replace: true });
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#f9f6f2] flex items-center justify-center p-6">
        <p className="text-sm text-[#0e0e0e] font-medium">Verifying administrator access...</p>
      </div>
    );
  }

  const navLinks: { id: DashboardTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'orders', label: 'Manage Orders', icon: ClipboardList },
    { id: 'collections', label: 'Manage Collections', icon: Layers },
    { id: 'gallery', label: 'Manage Gallery', icon: ImageIcon },
    { id: 'content', label: 'Website Content', icon: FileText },
    { id: 'settings', label: 'Admin Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#f9f6f2] flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="lg:hidden bg-[#0e0e0e] text-white px-4 h-16 flex items-center justify-between sticky top-0 z-30">
        <span className="font-serif text-lg font-semibold">Victor Fashion Empire</span>
        <button
          type="button"
          onClick={() => setMobileNavOpen((p) => !p)}
          className="w-10 h-10 flex items-center justify-center rounded-none hover:bg-white/10"
          aria-label="Toggle admin menu"
        >
          {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          mobileNavOpen ? 'block' : 'hidden'
        } lg:block w-full lg:w-64 bg-[#0e0e0e] text-white shrink-0 flex flex-col justify-between border-r border-white/10`}
      >
        <div className="p-5 space-y-6">
          <div className="bg-white p-3 rounded-none">
            <img
              src={contentForm.logo_url || OFFICIAL_LOGO_PATH}
              alt="Victor Fashion Empire"
              referrerPolicy="no-referrer"
              className="h-10 w-auto object-contain mx-auto"
            />
          </div>

          <nav className="space-y-1" aria-label="Admin navigation">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-none transition-colors ${
                    isActive
                      ? 'bg-[#892500] text-[#ffffff] font-semibold'
                      : 'text-white/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-5 border-t border-white/10 space-y-3 text-xs">
          <p className="text-white/60 truncate" title={adminEmail}>
            Signed in: {adminEmail}
          </p>
          <div className="flex items-center justify-between gap-2">
            <Link to="/" className="text-[#ea9195] hover:underline">
              View Website
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 text-white/80 hover:text-white"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
        {feedback && (
          <div
            role="status"
            className={`p-4 rounded-none border text-sm flex items-center justify-between gap-3 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{feedback.text}</span>
            </div>
            <button type="button" onClick={() => setFeedback(null)} aria-label="Dismiss notice">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div>
              <h1 className="font-serif text-3xl font-semibold text-[#0e0e0e]">
                Dashboard Overview
              </h1>
              <p className="text-sm text-[#080808]/65">
                Live counts from your Victor Fashion Empire database.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { label: 'Total Orders', value: stats.totalOrders },
                { label: 'New Orders', value: stats.newOrders },
                { label: 'Pending Orders', value: stats.pendingOrders },
                { label: 'Completed Orders', value: stats.completedOrders },
                { label: 'Collections', value: stats.totalCollections },
                { label: 'Gallery Images', value: stats.totalGallery },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="bg-white border border-black/10 rounded-none p-5 space-y-1"
                >
                  <p className="text-xs text-[#080808]/60">{kpi.label}</p>
                  <p className="font-serif text-3xl font-semibold text-[#0e0e0e] tabular-nums">
                    {loadingData ? '—' : kpi.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="bg-white border border-black/10 rounded-none p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-semibold text-[#0e0e0e]">
                  Recent Customer Orders
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="text-xs font-semibold text-[#0e0e0e] hover:text-[#892500]"
                >
                  Manage All Orders
                </button>
              </div>

              {orders.length === 0 ? (
                <p className="text-sm text-[#080808]/65 py-6">
                  No customer orders have been submitted yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-black/10 text-xs uppercase text-[#080808]/55">
                        <th className="py-2.5 pr-4">Reference</th>
                        <th className="py-2.5 pr-4">Customer</th>
                        <th className="py-2.5 pr-4">Category</th>
                        <th className="py-2.5 pr-4">Status</th>
                        <th className="py-2.5">Submitted</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/10">
                      {orders.slice(0, 6).map((ord) => (
                        <tr key={ord.id} className="hover:bg-[#f9f6f2]/50">
                          <td className="py-3 pr-4 font-mono text-xs tabular-nums">
                            {ord.order_reference}
                          </td>
                          <td className="py-3 pr-4 font-medium">{ord.customer_name}</td>
                          <td className="py-3 pr-4 text-[#080808]/75">{ord.outfit_category}</td>
                          <td className="py-3 pr-4 font-medium text-[#0e0e0e]">{ord.status}</td>
                          <td className="py-3 text-xs text-[#080808]/60 tabular-nums">
                            {new Date(ord.created_at).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: MANAGE ORDERS */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="font-serif text-3xl font-semibold text-[#0e0e0e]">
                  Customer Orders
                </h1>
                <p className="text-sm text-[#080808]/65">
                  Review submitted orders, update progress, and reach customers via WhatsApp.
                </p>
              </div>
            </div>

            <div className="bg-white border border-black/10 rounded-none p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative max-w-sm w-full">
                <Search className="w-4 h-4 text-[#080808]/45 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search by customer, phone, or reference..."
                  className="w-full pl-9 pr-3 py-2 border border-black/15 rounded-none text-sm focus:outline-none focus:border-[#0e0e0e]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {['All', ...ORDER_STATUSES].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderStatusFilter(st)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-none transition-colors ${
                      orderStatusFilter === st
                        ? 'bg-[#0e0e0e] text-white'
                        : 'bg-[#f9f6f2] text-[#080808]/80 hover:bg-black/10'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white border border-black/10 rounded-none overflow-hidden">
              {filteredOrders.length === 0 ? (
                <div className="p-10 text-center text-sm text-[#080808]/65">
                  No orders match your current filter.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="bg-[#f9f6f2] border-b border-black/10 text-xs uppercase text-[#080808]/60">
                        <th className="py-3 px-4">Ref</th>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4">Completion</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/10">
                      {filteredOrders.map((ord) => (
                        <tr key={ord.id} className="hover:bg-[#f9f6f2]/40">
                          <td className="py-3 px-4 font-mono text-xs tabular-nums">
                            {ord.order_reference}
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-semibold text-[#080808]">{ord.customer_name}</p>
                            <p className="text-xs text-[#080808]/60 tabular-nums">{ord.phone}</p>
                          </td>
                          <td className="py-3 px-4 text-xs">{ord.outfit_category}</td>
                          <td className="py-3 px-4 text-xs tabular-nums text-[#080808]/75">
                            {ord.completion_date || 'Not specified'}
                          </td>
                          <td className="py-3 px-4">
                            <select
                              aria-label={`Status for ${ord.order_reference}`}
                              value={ord.status}
                              onChange={(e) =>
                                handleUpdateOrderStatus(ord.id, e.target.value as OrderStatus)
                              }
                              className="px-2.5 py-1 border border-black/15 rounded-none text-xs bg-white font-medium"
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                            <button
                              type="button"
                              onClick={() => setSelectedOrder(ord)}
                              className="px-2.5 py-1.5 border border-[#0e0e0e] text-[#0e0e0e] text-xs font-semibold rounded-none hover:bg-[#0e0e0e] hover:text-white"
                            >
                              Details
                            </button>
                            <a
                              href={buildWhatsAppLink(
                                `Hello ${ord.customer_name}, regarding your Victor Fashion Empire order (${ord.order_reference} — ${ord.outfit_category}).`,
                                ord.phone
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#892500] text-[#ffffff] text-xs font-semibold rounded-none hover:bg-[#0e0e0e]"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              WhatsApp
                            </a>
                            <button
                              type="button"
                              onClick={() => handleDeleteOrder(ord.id)}
                              className="p-1.5 text-red-700 hover:bg-red-50 rounded-none"
                              aria-label={`Delete order ${ord.order_reference}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: MANAGE COLLECTIONS */}
        {activeTab === 'collections' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="font-serif text-3xl font-semibold text-[#0e0e0e]">
                  Manage Collections
                </h1>
                <p className="text-sm text-[#080808]/65">
                  Add, edit, price, reorder, or toggle visibility of fashion collections.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCollectionFile(null);
                  setEditingCollection({
                    name: '',
                    category: COLLECTION_CATEGORIES[0],
                    description: '',
                    price: '',
                    is_featured: true,
                    is_active: true,
                    display_order: collections.length + 1,
                  });
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#892500] text-[#ffffff] text-xs font-semibold rounded-none hover:bg-[#0e0e0e]"
              >
                <Plus className="w-4 h-4" />
                Add Collection
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {collections.map((col) => (
                <div
                  key={col.id}
                  className="bg-white border border-black/10 rounded-none overflow-hidden flex flex-col"
                >
                  <div className="aspect-[4/3] bg-[#f9f6f2] relative">
                    <SafeImage
                      src={col.image_url}
                      alt={col.name}
                      category={col.category}
                      fallbackTitle={col.name}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-[#080808]/60">
                        <span>{col.category}</span>
                        <span className="tabular-nums">
                          {col.is_active ? 'Visible' : 'Hidden'} · Order #{col.display_order}
                        </span>
                      </div>
                      <h3 className="font-serif text-xl font-semibold text-[#0e0e0e]">
                        {col.name}
                      </h3>
                      <p className="text-xs text-[#080808]/75 line-clamp-2">{col.description}</p>
                      <p className="text-xs font-semibold text-[#0e0e0e] tabular-nums">
                        {col.price?.trim() ? col.price : 'Contact for Pricing'}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-black/10 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setCollectionFile(null);
                          setEditingCollection(col);
                        }}
                        className="px-3 py-1.5 border border-[#0e0e0e] text-[#0e0e0e] text-xs font-semibold rounded-none hover:bg-[#0e0e0e] hover:text-white"
                      >
                        Edit
                      </button>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleCollectionVisibility(col)}
                          className="p-1.5 border border-black/15 rounded-none text-[#080808]/75 hover:bg-[#f9f6f2]"
                          aria-label={col.is_active ? 'Hide collection' : 'Show collection'}
                        >
                          {col.is_active ? (
                            <Eye className="w-4 h-4" />
                          ) : (
                            <EyeOff className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCollection(col.id)}
                          className="p-1.5 text-red-700 hover:bg-red-50 rounded-none"
                          aria-label={`Delete ${col.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: MANAGE GALLERY */}
        {activeTab === 'gallery' && (
          <div className="space-y-8">
            <div>
              <h1 className="font-serif text-3xl font-semibold text-[#0e0e0e]">
                Manage Gallery
              </h1>
              <p className="text-sm text-[#080808]/65">
                Upload single or multiple outfit photographs to Supabase Storage and edit details.
              </p>
            </div>

            <form
              onSubmit={handleGalleryUpload}
              className="bg-white border border-black/10 rounded-none p-6 space-y-5"
            >
              <h2 className="font-serif text-xl font-semibold text-[#0e0e0e]">
                Upload New Photographs
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    Image Title (optional for multi-upload)
                  </label>
                  <input
                    type="text"
                    value={galleryTitle}
                    onChange={(e) => setGalleryTitle(e.target.value)}
                    placeholder="e.g. Royal Blue Embroidered Senator"
                    className="w-full px-3.5 py-2 border border-black/15 rounded-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Category *</label>
                  <select
                    value={galleryCategory}
                    onChange={(e) => setGalleryCategory(e.target.value)}
                    className="w-full px-3.5 py-2 border border-black/15 rounded-none text-sm bg-white"
                  >
                    {GALLERY_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Description (Optional)
                </label>
                <input
                  type="text"
                  value={galleryDescription}
                  onChange={(e) => setGalleryDescription(e.target.value)}
                  placeholder="Brief note about fabric, embroidery, or occasion"
                  className="w-full px-3.5 py-2 border border-black/15 rounded-none text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Select Photographs (JPG, PNG, WEBP up to 5MB each) *
                </label>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setGalleryUploadFiles(Array.from(e.target.files || []))}
                  className="block w-full text-xs text-[#080808]/75 file:mr-4 file:py-2 file:px-4 file:rounded-none file:border-0 file:text-xs file:font-semibold file:bg-[#0e0e0e] file:text-white hover:file:bg-[#892500]"
                />
                {galleryUploadFiles.length > 0 && (
                  <p className="text-xs text-[#0e0e0e] mt-1.5 tabular-nums">
                    {galleryUploadFiles.length} file(s) selected
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={uploadingGallery}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#892500] text-[#ffffff] text-xs font-semibold rounded-none hover:bg-[#0e0e0e] disabled:opacity-60"
              >
                <Upload className="w-4 h-4" />
                {uploadingGallery ? 'Uploading...' : 'Upload to Gallery'}
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {gallery.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-black/10 rounded-none overflow-hidden flex flex-col"
                >
                  <div className="aspect-[4/3] bg-[#f9f6f2]">
                    <SafeImage
                      src={item.image_url}
                      alt={item.title}
                      category={item.category}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-[#892500] font-medium">
                        {item.category}
                      </p>
                      <h3 className="font-serif text-lg font-semibold text-[#0e0e0e]">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="text-xs text-[#080808]/70 mt-1">{item.description}</p>
                      )}
                    </div>
                    <div className="pt-2 border-t border-black/10 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setEditingGallery(item)}
                        className="px-3 py-1.5 border border-[#0e0e0e] text-[#0e0e0e] text-xs font-semibold rounded-none hover:bg-[#0e0e0e] hover:text-white"
                      >
                        Edit Details
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteGalleryItem(item.id)}
                        className="p-1.5 text-red-700 hover:bg-red-50 rounded-none"
                        aria-label={`Delete ${item.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: WEBSITE CONTENT */}
        {activeTab === 'content' && (
          <div className="space-y-6">
            <div>
              <h1 className="font-serif text-3xl font-semibold text-[#0e0e0e]">
                Website Content Management
              </h1>
              <p className="text-sm text-[#080808]/65">
                Update public headings, homepage introduction, and About Us sections.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleSaveSettingsMap([
                  'hero_heading',
                  'hero_description',
                  'home_intro_heading',
                  'home_intro_text',
                  'about_intro',
                  'about_who_we_are',
                  'about_what_we_do',
                  'about_approach',
                  'about_commitment',
                ]);
              }}
              className="bg-white border border-black/10 rounded-none p-6 sm:p-8 space-y-6"
            >
              <div className="space-y-4">
                <h2 className="font-serif text-xl font-semibold text-[#0e0e0e] border-b border-black/10 pb-2">
                  Homepage Content
                </h2>
                <div>
                  <label className="block text-xs font-semibold mb-1">Hero Heading</label>
                  <input
                    type="text"
                    value={contentForm.hero_heading}
                    onChange={(e) =>
                      setContentForm({ ...contentForm, hero_heading: e.target.value })
                    }
                    className="w-full px-3.5 py-2 border border-black/15 rounded-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Hero Supporting Text</label>
                  <textarea
                    rows={2}
                    value={contentForm.hero_description}
                    onChange={(e) =>
                      setContentForm({ ...contentForm, hero_description: e.target.value })
                    }
                    className="w-full px-3.5 py-2 border border-black/15 rounded-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Homepage Introduction Heading
                  </label>
                  <input
                    type="text"
                    value={contentForm.home_intro_heading}
                    onChange={(e) =>
                      setContentForm({ ...contentForm, home_intro_heading: e.target.value })
                    }
                    className="w-full px-3.5 py-2 border border-black/15 rounded-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Homepage Introduction Text
                  </label>
                  <textarea
                    rows={3}
                    value={contentForm.home_intro_text}
                    onChange={(e) =>
                      setContentForm({ ...contentForm, home_intro_text: e.target.value })
                    }
                    className="w-full px-3.5 py-2 border border-black/15 rounded-none text-sm"
                  />
                </div>
              </div>

              <div className="space-y-4 pt-4">
                <h2 className="font-serif text-xl font-semibold text-[#0e0e0e] border-b border-black/10 pb-2">
                  About Us Page Content
                </h2>
                <div>
                  <label className="block text-xs font-semibold mb-1">About Us Introduction</label>
                  <textarea
                    rows={3}
                    value={contentForm.about_intro}
                    onChange={(e) =>
                      setContentForm({ ...contentForm, about_intro: e.target.value })
                    }
                    className="w-full px-3.5 py-2 border border-black/15 rounded-none text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Who We Are</label>
                    <textarea
                      rows={3}
                      value={contentForm.about_who_we_are}
                      onChange={(e) =>
                        setContentForm({ ...contentForm, about_who_we_are: e.target.value })
                      }
                      className="w-full px-3.5 py-2 border border-black/15 rounded-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">What We Do</label>
                    <textarea
                      rows={3}
                      value={contentForm.about_what_we_do}
                      onChange={(e) =>
                        setContentForm({ ...contentForm, about_what_we_do: e.target.value })
                      }
                      className="w-full px-3.5 py-2 border border-black/15 rounded-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Our Approach to Fashion
                    </label>
                    <textarea
                      rows={3}
                      value={contentForm.about_approach}
                      onChange={(e) =>
                        setContentForm({ ...contentForm, about_approach: e.target.value })
                      }
                      className="w-full px-3.5 py-2 border border-black/15 rounded-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Our Commitment to Quality
                    </label>
                    <textarea
                      rows={3}
                      value={contentForm.about_commitment}
                      onChange={(e) =>
                        setContentForm({ ...contentForm, about_commitment: e.target.value })
                      }
                      className="w-full px-3.5 py-2 border border-black/15 rounded-none text-sm"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="px-7 py-3 bg-[#892500] text-[#ffffff] text-sm font-semibold rounded-none hover:bg-[#0e0e0e] disabled:opacity-60"
              >
                {savingSettings ? 'Saving Content...' : 'Publish Content Updates'}
              </button>
            </form>
          </div>
        )}

        {/* TAB 6: ADMIN SETTINGS */}
        {activeTab === 'settings' && (
          <div className="space-y-8">
            <div>
              <h1 className="font-serif text-3xl font-semibold text-[#0e0e0e]">
                Admin Settings
              </h1>
              <p className="text-sm text-[#080808]/65">
                Update official contact details, shop address, brand logo, and password.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSaveSettingsMap([
                    'business_phone',
                    'business_whatsapp',
                    'business_email',
                    'business_address',
                    'logo_url',
                  ]);
                }}
                className="bg-white border border-black/10 rounded-none p-6 space-y-5"
              >
                <h2 className="font-serif text-xl font-semibold text-[#0e0e0e]">
                  Business Contact &amp; Branding
                </h2>

                <div>
                  <label className="block text-xs font-semibold mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={contentForm.business_phone}
                    onChange={(e) =>
                      setContentForm({ ...contentForm, business_phone: e.target.value })
                    }
                    className="w-full px-3.5 py-2 border border-black/15 rounded-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">WhatsApp Number</label>
                  <input
                    type="text"
                    value={contentForm.business_whatsapp}
                    onChange={(e) =>
                      setContentForm({ ...contentForm, business_whatsapp: e.target.value })
                    }
                    className="w-full px-3.5 py-2 border border-black/15 rounded-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Email Address</label>
                  <input
                    type="email"
                    value={contentForm.business_email}
                    onChange={(e) =>
                      setContentForm({ ...contentForm, business_email: e.target.value })
                    }
                    className="w-full px-3.5 py-2 border border-black/15 rounded-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Physical Shop Address</label>
                  <textarea
                    rows={2}
                    value={contentForm.business_address}
                    onChange={(e) =>
                      setContentForm({ ...contentForm, business_address: e.target.value })
                    }
                    className="w-full px-3.5 py-2 border border-black/15 rounded-none text-sm"
                  />
                </div>

                <div className="pt-2 border-t border-black/10 space-y-2">
                  <label className="block text-xs font-semibold">
                    Replace Official Brand Logo (Optional)
                  </label>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                    className="block w-full text-xs text-[#080808]/75 file:mr-3 file:py-2 file:px-3 file:rounded-none file:border-0 file:bg-[#f9f6f2] file:font-semibold"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingSettings}
                  className="px-6 py-2.5 bg-[#0e0e0e] text-white text-xs font-semibold rounded-none hover:bg-[#892500] disabled:opacity-60"
                >
                  {savingSettings ? 'Saving...' : 'Save Contact & Branding'}
                </button>
              </form>

              <form
                onSubmit={handleChangePassword}
                className="bg-white border border-black/10 rounded-none p-6 space-y-5 h-fit"
              >
                <h2 className="font-serif text-xl font-semibold text-[#0e0e0e]">
                  Change Administrator Password
                </h2>
                <div>
                  <label className="block text-xs font-semibold mb-1">New Password</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="w-full px-3.5 py-2 border border-black/15 rounded-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full px-3.5 py-2 border border-black/15 rounded-none text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#892500] text-[#ffffff] text-xs font-semibold rounded-none hover:bg-[#0e0e0e]"
                >
                  Update Password
                </button>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* Modal: Add/Edit Collection */}
      {editingCollection && (
        <div
          className="fixed inset-0 z-50 bg-[#080808]/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white max-w-lg w-full rounded-none p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold text-[#0e0e0e]">
                {editingCollection.id ? 'Edit Collection' : 'Add Collection'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingCollection(null)}
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCollection} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Collection Name *</label>
                <input
                  type="text"
                  required
                  value={editingCollection.name || ''}
                  onChange={(e) =>
                    setEditingCollection({ ...editingCollection, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-black/15 rounded-none text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Category *</label>
                  <select
                    value={editingCollection.category || COLLECTION_CATEGORIES[0]}
                    onChange={(e) =>
                      setEditingCollection({ ...editingCollection, category: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-black/15 rounded-none text-sm bg-white"
                  >
                    {COLLECTION_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Display Order</label>
                  <input
                    type="number"
                    value={editingCollection.display_order ?? 0}
                    onChange={(e) =>
                      setEditingCollection({
                        ...editingCollection,
                        display_order: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 border border-black/15 rounded-none text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Price (Leave blank for &ldquo;Contact for Pricing&rdquo;)
                </label>
                <input
                  type="text"
                  value={editingCollection.price || ''}
                  onChange={(e) =>
                    setEditingCollection({ ...editingCollection, price: e.target.value })
                  }
                  placeholder="e.g. From ₦85,000"
                  className="w-full px-3 py-2 border border-black/15 rounded-none text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={editingCollection.description || ''}
                  onChange={(e) =>
                    setEditingCollection({ ...editingCollection, description: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-black/15 rounded-none text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Collection Photograph
                </label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setCollectionFile(e.target.files?.[0] || null)}
                  className="block w-full text-xs"
                />
              </div>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={Boolean(editingCollection.is_featured)}
                    onChange={(e) =>
                      setEditingCollection({
                        ...editingCollection,
                        is_featured: e.target.checked,
                      })
                    }
                  />
                  Featured on Homepage
                </label>
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={editingCollection.is_active !== false}
                    onChange={(e) =>
                      setEditingCollection({
                        ...editingCollection,
                        is_active: e.target.checked,
                      })
                    }
                  />
                  Visible on Website
                </label>
              </div>
              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingCollection(null)}
                  className="px-4 py-2 border border-black/15 text-xs font-semibold rounded-none"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCollection}
                  className="px-5 py-2 bg-[#0e0e0e] text-white text-xs font-semibold rounded-none"
                >
                  {savingCollection ? 'Saving...' : 'Save Collection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Gallery Details */}
      {editingGallery && (
        <div
          className="fixed inset-0 z-50 bg-[#080808]/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white max-w-md w-full rounded-none p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-[#0e0e0e]">
                Edit Gallery Details
              </h2>
              <button type="button" onClick={() => setEditingGallery(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveGalleryEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={editingGallery.title}
                  onChange={(e) =>
                    setEditingGallery({ ...editingGallery, title: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-black/15 rounded-none text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Category *</label>
                <select
                  value={editingGallery.category}
                  onChange={(e) =>
                    setEditingGallery({ ...editingGallery, category: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-black/15 rounded-none text-sm bg-white"
                >
                  {GALLERY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editingGallery.description || ''}
                  onChange={(e) =>
                    setEditingGallery({ ...editingGallery, description: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-black/15 rounded-none text-sm"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingGallery(null)}
                  className="px-4 py-2 border border-black/15 text-xs font-semibold rounded-none"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0e0e0e] text-white text-xs font-semibold rounded-none"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Order Details */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-[#080808]/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white max-w-xl w-full rounded-none p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-xs text-[#892500] font-semibold">
                  {selectedOrder.order_reference}
                </p>
                <h2 className="font-serif text-2xl font-semibold text-[#0e0e0e]">
                  {selectedOrder.customer_name}
                </h2>
              </div>
              <button type="button" onClick={() => setSelectedOrder(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs bg-[#f9f6f2] p-4 rounded-none">
              <div>
                <p className="text-[#080808]/55">Phone</p>
                <p className="font-semibold tabular-nums">{selectedOrder.phone}</p>
              </div>
              <div>
                <p className="text-[#080808]/55">Email</p>
                <p className="font-semibold break-all">{selectedOrder.email || 'Not provided'}</p>
              </div>
              <div>
                <p className="text-[#080808]/55">Outfit Category</p>
                <p className="font-semibold">{selectedOrder.outfit_category}</p>
              </div>
              <div>
                <p className="text-[#080808]/55">Preferred Completion</p>
                <p className="font-semibold tabular-nums">
                  {selectedOrder.completion_date || 'Flexible'}
                </p>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <p className="text-xs font-semibold text-[#0e0e0e]">Outfit Description</p>
                <p className="text-[#080808]/80 mt-0.5">{selectedOrder.description}</p>
              </div>
              {selectedOrder.fabric && (
                <div>
                  <p className="text-xs font-semibold text-[#0e0e0e]">Preferred Fabric</p>
                  <p className="text-[#080808]/80 mt-0.5">{selectedOrder.fabric}</p>
                </div>
              )}
              {selectedOrder.measurements && (
                <div>
                  <p className="text-xs font-semibold text-[#0e0e0e]">Measurements</p>
                  <p className="text-[#080808]/80 whitespace-pre-line mt-0.5">
                    {selectedOrder.measurements}
                  </p>
                </div>
              )}
              {selectedOrder.reference_image_url && (
                <div>
                  <p className="text-xs font-semibold text-[#0e0e0e] mb-1.5">
                    Customer Reference Design
                  </p>
                  <img
                    src={selectedOrder.reference_image_url}
                    alt="Customer reference design"
                    referrerPolicy="no-referrer"
                    className="max-h-64 rounded-none border border-black/10 object-contain"
                  />
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-black/10 flex flex-wrap items-center justify-between gap-3">
              <a
                href={buildWhatsAppLink(
                  `Hello ${selectedOrder.customer_name}, thank you for your Victor Fashion Empire order (${selectedOrder.order_reference} — ${selectedOrder.outfit_category}).`,
                  selectedOrder.phone
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#892500] text-[#ffffff] text-xs font-semibold rounded-none hover:bg-[#0e0e0e]"
              >
                <MessageCircle className="w-4 h-4" />
                Contact Customer on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 border border-black/15 text-xs font-semibold rounded-none"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
