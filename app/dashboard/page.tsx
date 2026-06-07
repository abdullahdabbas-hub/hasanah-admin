'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

type Content = { id: string; content_type: string; arabic_text: string; source: string; status: string; category_id: string };
type Category = { id: string; name_arabic: string };

export default function Dashboard() {
  const router = useRouter();
  const [contents, setContents]     = useState<Content[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading]       = useState(true);
  const [tab, setTab]               = useState<'list' | 'add'>('list');
  const [filter, setFilter]         = useState('all');

  // Form state
  const [form, setForm] = useState({
    content_type: 'hadith',
    arabic_text:  '',
    source:       '',
    category_id:  '',
    status:       'published',
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg]       = useState('');

  useEffect(() => {
    if (!localStorage.getItem('admin_auth')) router.push('/');
    else loadData();
  }, []);

  async function loadData() {
    const [c, cats] = await Promise.all([
      supabase.from('content').select('*').order('created_at', { ascending: false }),
      supabase.from('categories').select('*').order('sort_order'),
    ]);
    setContents(c.data || []);
    setCategories(cats.data || []);
    setLoading(false);
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!form.arabic_text.trim()) return;
    setSaving(true);
    setMsg('');
    const { error } = await supabase.from('content').insert([{
      ...form,
      published_at: new Date().toISOString(),
    }]);
    if (error) setMsg('❌ خطأ: ' + error.message);
    else {
      setMsg('✅ تم الحفظ بنجاح');
      setForm({ content_type: 'hadith', arabic_text: '', source: '', category_id: '', status: 'published' });
      loadData();
    }
    setSaving(false);
  }

  async function handleDelete(id: string) {
    if (!confirm('هل أنت متأكد من الحذف؟')) return;
    await supabase.from('content').delete().eq('id', id);
    loadData();
  }

  async function toggleStatus(id: string, current: string) {
    const next = current === 'published' ? 'draft' : 'published';
    await supabase.from('content').update({ status: next }).eq('id', id);
    loadData();
  }

  const filtered = filter === 'all' ? contents : contents.filter(c => c.content_type === filter);

  const typeLabel: Record<string, string> = { hadith: 'حديث', dua: 'دعاء', athkar: 'ذكر' };
  const typeColor: Record<string, string> = { hadith: 'bg-blue-100 text-blue-700', dua: 'bg-green-100 text-green-700', athkar: 'bg-yellow-100 text-yellow-700' };

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Navbar */}
      <nav className="bg-[#1B2E5E] text-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="text-2xl font-bold" style={{ fontFamily: 'serif' }}>حسنة</span>
          <span className="text-blue-200 text-sm">لوحة الإدارة</span>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="text-gray-300">{contents.length} محتوى</span>
          <button onClick={() => { localStorage.removeItem('admin_auth'); router.push('/'); }} className="text-red-300 hover:text-red-100">
            خروج
          </button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto p-6">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: 'إجمالي المحتوى', value: contents.length, color: 'bg-[#1B2E5E]' },
            { label: 'منشور', value: contents.filter(c => c.status === 'published').length, color: 'bg-[#1A5C3A]' },
            { label: 'مسودة', value: contents.filter(c => c.status === 'draft').length, color: 'bg-gray-500' },
          ].map(s => (
            <div key={s.label} className={`${s.color} text-white rounded-xl p-4 text-center`}>
              <div className="text-3xl font-bold">{s.value}</div>
              <div className="text-sm opacity-80 mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button onClick={() => setTab('list')} className={`px-5 py-2 rounded-full text-sm font-medium transition ${tab === 'list' ? 'bg-[#1B2E5E] text-white' : 'bg-white text-gray-600 border'}`}>
            قائمة المحتوى
          </button>
          <button onClick={() => setTab('add')} className={`px-5 py-2 rounded-full text-sm font-medium transition ${tab === 'add' ? 'bg-[#C9952A] text-white' : 'bg-white text-gray-600 border'}`}>
            + إضافة محتوى
          </button>
        </div>

        {/* Add Form */}
        {tab === 'add' && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border mb-6">
            <h2 className="text-lg font-bold text-[#1B2E5E] mb-4">إضافة محتوى جديد</h2>
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">النوع</label>
                  <select value={form.content_type} onChange={e => setForm({...form, content_type: e.target.value})}
                    className="w-full border rounded-lg p-2 text-right bg-gray-50">
                    <option value="hadith">حديث</option>
                    <option value="dua">دعاء</option>
                    <option value="athkar">ذكر</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">التصنيف</label>
                  <select value={form.category_id} onChange={e => setForm({...form, category_id: e.target.value})}
                    className="w-full border rounded-lg p-2 text-right bg-gray-50">
                    <option value="">بدون تصنيف</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name_arabic}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">النص العربي *</label>
                <textarea value={form.arabic_text} onChange={e => setForm({...form, arabic_text: e.target.value})}
                  className="w-full border rounded-lg p-3 text-right bg-gray-50 h-28 resize-none focus:outline-none focus:border-[#C9952A]"
                  placeholder="اكتب النص هنا..." dir="rtl" required />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">المصدر</label>
                <input value={form.source} onChange={e => setForm({...form, source: e.target.value})}
                  className="w-full border rounded-lg p-2 text-right bg-gray-50 focus:outline-none focus:border-[#C9952A]"
                  placeholder="صحيح البخاري" dir="rtl" />
              </div>

              {msg && <p className="text-sm text-center">{msg}</p>}

              <button type="submit" disabled={saving}
                className="w-full bg-[#C9952A] text-white py-3 rounded-full font-semibold hover:bg-[#b8841e] disabled:opacity-50 transition">
                {saving ? 'جاري الحفظ...' : 'حفظ المحتوى'}
              </button>
            </form>
          </div>
        )}

        {/* Content List */}
        {tab === 'list' && (
          <>
            {/* Filter */}
            <div className="flex gap-2 mb-4">
              {['all', 'hadith', 'dua', 'athkar'].map(f => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`px-4 py-1.5 rounded-full text-sm transition ${filter === f ? 'bg-[#1B2E5E] text-white' : 'bg-white border text-gray-600'}`}>
                  {f === 'all' ? 'الكل' : typeLabel[f]}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="text-center py-12 text-gray-400">جاري التحميل...</div>
            ) : (
              <div className="space-y-3">
                {filtered.map(item => (
                  <div key={item.id} className="bg-white rounded-xl p-4 shadow-sm border flex gap-4 items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${typeColor[item.content_type] || 'bg-gray-100 text-gray-600'}`}>
                          {typeLabel[item.content_type] || item.content_type}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${item.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                          {item.status === 'published' ? 'منشور' : 'مسودة'}
                        </span>
                      </div>
                      <p className="text-right text-gray-800 leading-relaxed line-clamp-2" dir="rtl">{item.arabic_text}</p>
                      {item.source && <p className="text-right text-xs text-gray-400 mt-1" dir="rtl">— {item.source}</p>}
                    </div>
                    <div className="flex flex-col gap-2 shrink-0">
                      <button onClick={() => toggleStatus(item.id, item.status)}
                        className="text-xs px-3 py-1 rounded-full border border-gray-200 hover:bg-gray-50 transition">
                        {item.status === 'published' ? 'إخفاء' : 'نشر'}
                      </button>
                      <button onClick={() => handleDelete(item.id)}
                        className="text-xs px-3 py-1 rounded-full border border-red-200 text-red-500 hover:bg-red-50 transition">
                        حذف
                      </button>
                    </div>
                  </div>
                ))}
                {filtered.length === 0 && (
                  <div className="text-center py-12 text-gray-400">لا يوجد محتوى</div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
