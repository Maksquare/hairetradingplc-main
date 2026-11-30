import React from 'react';
import { getSiteSettings } from '@/lib/services/settings';
import { SettingsClient } from './SettingsClient';

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();

  return <SettingsClient initialSettings={settings} />;
}

