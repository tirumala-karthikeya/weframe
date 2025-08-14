import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  tenant: {
    id: string;
    name: string;
  };
}

interface Event {
  id: string;
  title: string;
  date: string;
  capacity: number;
  confirmedCount: number;
  waitlistedCount: number;
  canceledCount: number;
  percentageFilled: number;
}

interface SummaryAnalytics {
  totalEvents: number;
  totalConfirmed: number;
  totalWaitlisted: number;
  totalCanceled: number;
}

interface RecentActivity {
  id: string;
  action: string;
  note: string;
  createdAt: string;
  user: {
    name: string;
  };
  event: {
    title: string;
  };
}

interface DashboardData {
  upcomingEvents: Event[];
  summaryAnalytics: SummaryAnalytics;
  recentActivity: RecentActivity[];
}

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      router.push('/login');
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      
      // Fetch dashboard data if user is organizer or admin
      if (parsedUser.role === 'organizer' || parsedUser.role === 'admin') {
        fetchDashboardData(token);
      }
    } catch (error) {
      console.error('Error parsing user data:', error);
      router.push('/login');
    } finally {
      setLoading(false);
    }
  }, [router]);

  const fetchDashboardData = async (token: string) => {
    try {
      const response = await fetch('/api/dashboard', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch dashboard data');
      }

      const data = await response.json();
      setDashboardData(data.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Failed to load dashboard data');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 90) return 'text-red-600';
    if (percentage >= 75) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getProgressBgColor = (percentage: number) => {
    if (percentage >= 90) return 'bg-red-100';
    if (percentage >= 75) return 'bg-yellow-100';
    return 'bg-green-100';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <>
      <Head>
        <title>Dashboard - WeFrame Events</title>
        <meta name="description" content="Event booking dashboard" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  WeFrame Event Booking
                </h1>
                <p className="text-gray-600">
                  Welcome, {user.name} ({user.role})
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-600">
                  {user.tenant.name}
                </span>
                <button
                  onClick={handleLogout}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
              {/* User Info Card */}
            <div className="bg-white overflow-hidden shadow rounded-lg mb-6">
                <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                    User Information
                  </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <span className="text-sm font-medium text-gray-500">Name:</span>
                      <span className="ml-2 text-sm text-gray-900">{user.name}</span>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-500">Email:</span>
                      <span className="ml-2 text-sm text-gray-900">{user.email}</span>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-500">Role:</span>
                      <span className="ml-2 text-sm text-gray-900 capitalize">{user.role}</span>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-500">Tenant:</span>
                      <span className="ml-2 text-sm text-gray-900">{user.tenant.name}</span>
                    </div>
                  </div>
                </div>
              </div>

            {/* Organizer Dashboard */}
            {(user.role === 'organizer' || user.role === 'admin') && (
              <>
                {/* Summary Analytics */}
                {dashboardData && (
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                    <div className="bg-white overflow-hidden shadow rounded-lg">
                      <div className="px-4 py-5 sm:p-6">
                        <div className="flex items-center">
                          <div className="flex-shrink-0">
                            <div className="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                            </div>
                          </div>
                          <div className="ml-4">
                            <p className="text-sm font-medium text-gray-500">Total Events</p>
                            <p className="text-2xl font-semibold text-gray-900">{dashboardData.summaryAnalytics.totalEvents}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white overflow-hidden shadow rounded-lg">
                      <div className="px-4 py-5 sm:p-6">
                        <div className="flex items-center">
                          <div className="flex-shrink-0">
                            <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            </div>
                          </div>
                          <div className="ml-4">
                            <p className="text-sm font-medium text-gray-500">Confirmed Bookings</p>
                            <p className="text-2xl font-semibold text-gray-900">{dashboardData.summaryAnalytics.totalConfirmed}</p>
                          </div>
                        </div>
                      </div>
                    </div>

              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                        <div className="flex items-center">
                          <div className="flex-shrink-0">
                            <div className="w-8 h-8 bg-yellow-500 rounded-md flex items-center justify-center">
                              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            </div>
                          </div>
                          <div className="ml-4">
                            <p className="text-sm font-medium text-gray-500">Waitlisted</p>
                            <p className="text-2xl font-semibold text-gray-900">{dashboardData.summaryAnalytics.totalWaitlisted}</p>
                          </div>
                  </div>
                </div>
              </div>

              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                        <div className="flex items-center">
                          <div className="flex-shrink-0">
                            <div className="w-8 h-8 bg-red-500 rounded-md flex items-center justify-center">
                              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                    </div>
                    </div>
                          <div className="ml-4">
                            <p className="text-sm font-medium text-gray-500">Canceled</p>
                            <p className="text-2xl font-semibold text-gray-900">{dashboardData.summaryAnalytics.totalCanceled}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
                )}

                {/* Upcoming Events with Progress */}
                {dashboardData && dashboardData.upcomingEvents.length > 0 && (
                  <div className="bg-white overflow-hidden shadow rounded-lg mb-6">
                    <div className="px-4 py-5 sm:p-6">
                      <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                        Upcoming Events
                      </h3>
                      <div className="space-y-4">
                        {dashboardData.upcomingEvents.map((event) => (
                          <div key={event.id} className="border border-gray-200 rounded-lg p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <h4 className="text-lg font-medium text-gray-900">{event.title}</h4>
                                <p className="text-sm text-gray-500">{formatDate(event.date)}</p>
                                <div className="mt-2 flex items-center space-x-4 text-sm text-gray-600">
                                  <span>Capacity: {event.capacity}</span>
                                  <span>Confirmed: {event.confirmedCount}</span>
                                  <span>Waitlisted: {event.waitlistedCount}</span>
                                  <span>Canceled: {event.canceledCount}</span>
                                </div>
                              </div>
                              <div className="ml-4">
                                <div className={`w-16 h-16 rounded-full ${getProgressBgColor(event.percentageFilled)} flex items-center justify-center`}>
                                  <div className="text-center">
                                    <div className={`text-lg font-bold ${getProgressColor(event.percentageFilled)}`}>
                                      {Math.round(event.percentageFilled)}%
                                    </div>
                                    <div className="text-xs text-gray-500">filled</div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="mt-3">
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                  className={`h-2 rounded-full ${
                                    event.percentageFilled >= 90 ? 'bg-red-500' :
                                    event.percentageFilled >= 75 ? 'bg-yellow-500' : 'bg-green-500'
                                  }`}
                                  style={{ width: `${Math.min(event.percentageFilled, 100)}%` }}
                                ></div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Recent Activity */}
                {dashboardData && dashboardData.recentActivity.length > 0 && (
                  <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="px-4 py-5 sm:p-6">
                      <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                        Recent Activity
                      </h3>
                      <div className="space-y-3">
                        {dashboardData.recentActivity.map((activity) => (
                          <div key={activity.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                            <div className="flex-shrink-0">
                              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                              </div>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900">
                                {activity.user.name} - {activity.action.replace(/_/g, ' ').toLowerCase()}
                              </p>
                              <p className="text-sm text-gray-500">
                                {activity.event.title}
                              </p>
                              {activity.note && (
                                <p className="text-sm text-gray-600 mt-1">{activity.note}</p>
                              )}
                              <p className="text-xs text-gray-400 mt-1">
                                {formatDate(activity.createdAt)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                                 {error && (
                   <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                     <p className="text-red-800">{error}</p>
                   </div>
                 )}
                 
                 {/* Quick Actions */}
                 <div className="bg-white overflow-hidden shadow rounded-lg mb-6">
                   <div className="px-4 py-5 sm:p-6">
                     <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                       Quick Actions
              </h3>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <button 
                         onClick={() => router.push('/manage-events')}
                         className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                       >
                         Manage Events
                       </button>
                       <button 
                         onClick={() => router.push('/events')}
                         className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                       >
                         View All Events
                       </button>
                     </div>
                   </div>
              </div>
              </>
            )}

            {/* Attendee Dashboard */}
            {user.role === 'attendee' && (
              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                    Attendee Dashboard
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button 
                      onClick={() => router.push('/events')}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                    >
                      Browse Events
                    </button>
                    <button 
                      onClick={() => router.push('/my-bookings')}
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                    >
                      My Bookings
                    </button>
                    <button 
                      onClick={() => router.push('/my-notifications')}
                      className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                    >
                      My Notifications
                    </button>
              </div>
            </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </>
  );
}
