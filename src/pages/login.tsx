import { useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';

export default function Login() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    apiKey: ''
  });
  const [loginType, setLoginType] = useState<'attendee' | 'organization' | 'admin'>('attendee');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Validate required fields based on login type
    if (loginType === 'organization' && !formData.apiKey) {
      setError('API Key is required for organization login');
      setLoading(false);
      return;
    }

    if (loginType === 'admin' && !formData.apiKey) {
      setError('Admin API Key is required for admin login');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/login-mongodb', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          loginType,
          apiKey: formData.apiKey
        }),
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        router.push('/dashboard');
      } else {
        const data = await response.json();
        setError(data.error || 'Login failed');
      }
    } catch (error) {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Login - WeFrame Events</title>
        <meta name="description" content="Login to your account" />
      </Head>

      <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Sign in to your account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            WeFrame Event Booking System
          </p>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
            {/* Login Type Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                I want to sign in as:
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setLoginType('attendee')}
                  className={`py-2 px-3 border rounded-md text-xs font-medium ${
                    loginType === 'attendee'
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Attendee
                </button>
                <button
                  type="button"
                  onClick={() => setLoginType('organization')}
                  className={`py-2 px-3 border rounded-md text-xs font-medium ${
                    loginType === 'organization'
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Organization
                </button>
                <button
                  type="button"
                  onClick={() => setLoginType('admin')}
                  className={`py-2 px-3 border rounded-md text-xs font-medium ${
                    loginType === 'admin'
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Admin
                </button>
              </div>
            </div>

            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 rounded-md p-4">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <form className="space-y-6" onSubmit={handleLogin}>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter your email"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter your password"
                />
              </div>

              {(loginType === 'organization' || loginType === 'admin') && (
                <div>
                  <label htmlFor="apiKey" className="block text-sm font-medium text-gray-700">
                    {loginType === 'admin' ? 'Admin API Key' : 'Organization API Key'}
                  </label>
                  <input
                    id="apiKey"
                    name="apiKey"
                    type="text"
                    required
                    value={formData.apiKey}
                    onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder={`Enter your ${loginType} API key`}
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    {loginType === 'admin' 
                      ? 'Contact system administrator for admin API key'
                      : 'Contact admin to get your organization API key'
                    }
                  </p>
                </div>
              )}

              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
                    loading
                      ? 'bg-blue-400 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
                  }`}
                >
                  {loading ? 'Signing in...' : 'Sign in'}
                </button>
              </div>
            </form>

            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">Demo Credentials</span>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <div className="text-sm text-gray-600">
                  <p className="font-medium mb-2">Attendee Login (No API Key):</p>
                  <p>Email: alice@techcorp.com</p>
                  <p>Password: password123</p>
                </div>
                
                <div className="text-sm text-gray-600">
                  <p className="font-medium mb-2">Organization Login (API Key Required):</p>
                  <p>Email: organizer1@techcorp.com</p>
                  <p>Password: password123</p>
                  <p>API Key: org_techcorp_2024</p>
                </div>

                <div className="text-sm text-gray-600">
                  <p className="font-medium mb-2">Admin Login (Admin API Key Required):</p>
                  <p>Email: admin@weframe.com</p>
                  <p>Password: admin123</p>
                  <p>Admin API Key: admin_super_2024</p>
                </div>
              </div>

              <div className="mt-6">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">New user?</span>
                  </div>
                </div>

                <div className="mt-6">
                  <button
                    onClick={() => router.push('/signup')}
                    className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    Create new account
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
