import type {Metadata} from 'next';
import {SettingsPage} from '@/components/SettingsPage';

export const metadata: Metadata = {title: 'Settings · Reel Engine'};

export default function Settings() {
  return <SettingsPage />;
}
