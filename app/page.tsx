'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const router = useRouter();

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (password === 'hasanah_admin_2026') {
      localStorage.setItem('admin_auth', 'true');
      router.push('/dashboard');
    } else {
      setError('كلمة المرور غير صحيحة');
    }
  }

  return (
    <div className="min-h-screen bg-[#1B2E5E] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-8 w-full max-w-sm shadow-2xl">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-[#1B2E5E] mb-2" style={{ fontFamily: 'serif' }}>حسنة</h1>
          <p className="text-gray-400 text-sm">لوحة الإدارة</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-right text-sm text-gray-600 mb-1">كلمة المرور</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full border border-gray-200 rounded-lg p-3 text-right bg-gray-50 focus:outline-none focus:border-[#C9952A]"
              placeholder="••••••••"
              dir="rtl"
            />
          </div>
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          <button type="submit" className="w-full bg-[#C9952A] text-white py-3 rounded-full font-semibold hover:bg-[#b8841e] transition">
            دخول
          </button>
        </form>
      </div>
    </div>
  );
}
