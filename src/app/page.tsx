import Dashboard from '@/components/Dashboard';

/**
 * Root page — renders the live portfolio dashboard.
 * All real-time data fetching happens client-side via the Dashboard component.
 */
export default function Home() {
  return <Dashboard />;
}
