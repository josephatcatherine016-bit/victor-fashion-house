import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  CollectionItem,
  ConfigStatus,
  GalleryItem,
  WebsiteSettingsMap,
} from '../types/database';
import {
  DEFAULT_COLLECTIONS,
  DEFAULT_GALLERY,
  DEFAULT_SETTINGS,
} from '../lib/defaults';
import { supabase, isSupabaseClientConfigured } from '../lib/supabase';

interface SiteDataContextValue {
  settings: WebsiteSettingsMap;
  collections: CollectionItem[];
  gallery: GalleryItem[];
  loading: boolean;
  configStatus: ConfigStatus;
  usingDatabase: boolean;
  refreshPublicData: () => Promise<void>;
}

const SiteDataContext = createContext<SiteDataContextValue | undefined>(undefined);

export function SiteDataProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<WebsiteSettingsMap>(DEFAULT_SETTINGS);
  const [collections, setCollections] = useState<CollectionItem[]>(DEFAULT_COLLECTIONS);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY);
  const [loading, setLoading] = useState<boolean>(true);
  const [usingDatabase, setUsingDatabase] = useState<boolean>(false);
  const [configStatus, setConfigStatus] = useState<ConfigStatus>({
    supabaseConfigured: isSupabaseClientConfigured,
    serverAdminReady: false,
    missingVars: isSupabaseClientConfigured
      ? []
      : ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY'],
  });

  const refreshPublicData = useCallback(async () => {
    try {
      const statusRes = await fetch('/api/config/status');
      if (statusRes.ok) {
        const statusJson = (await statusRes.json()) as ConfigStatus;
        setConfigStatus(statusJson);
      }
    } catch {
      // Server status check failed quietly; fallback to client env detection
    }

    if (!supabase || !isSupabaseClientConfigured) {
      setSettings(DEFAULT_SETTINGS);
      setCollections(DEFAULT_COLLECTIONS);
      setGallery(DEFAULT_GALLERY);
      setUsingDatabase(false);
      setLoading(false);
      return;
    }

    try {
      const [settingsRes, collectionsRes, galleryRes] = await Promise.all([
        supabase.from('website_settings').select('setting_key, setting_value'),
        supabase
          .from('collections')
          .select('*')
          .eq('is_active', true)
          .order('display_order', { ascending: true }),
        supabase.from('gallery').select('*').order('created_at', { ascending: false }),
      ]);

      let dbConnected = false;

      if (!settingsRes.error && settingsRes.data && settingsRes.data.length > 0) {
        dbConnected = true;
        const merged = { ...DEFAULT_SETTINGS };
        for (const row of settingsRes.data) {
          if (row.setting_key in merged && typeof row.setting_value === 'string') {
            (merged as Record<string, string>)[row.setting_key] = row.setting_value;
          }
        }
        setSettings(merged);
      }

      if (!collectionsRes.error && collectionsRes.data && collectionsRes.data.length > 0) {
        dbConnected = true;
        setCollections(collectionsRes.data as CollectionItem[]);
      }

      if (!galleryRes.error && galleryRes.data && galleryRes.data.length > 0) {
        dbConnected = true;
        setGallery(galleryRes.data as GalleryItem[]);
      }

      setUsingDatabase(dbConnected);
    } catch {
      // Keep clean default storefront content if database tables are not yet initialized
      setUsingDatabase(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  return (
    <SiteDataContext.Provider
      value={{
        settings,
        collections,
        gallery,
        loading,
        configStatus,
        usingDatabase,
        refreshPublicData,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData(): SiteDataContextValue {
  const ctx = useContext(SiteDataContext);
  if (!ctx) {
    throw new Error('useSiteData must be used within SiteDataProvider');
  }
  return ctx;
}
