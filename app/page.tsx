// This dashboard has been retired. Content is managed in the admin panel inside
// hasanah-backend, which has a real login. Set ADMIN_PANEL_URL to link to it.
export default function RetiredPage() {
  const panelUrl = process.env.ADMIN_PANEL_URL;

  return (
    <main className="min-h-screen bg-[#1B2E5E] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-8 w-full max-w-sm shadow-2xl text-center">
        <h1 className="text-5xl font-bold text-[#1B2E5E] mb-4" style={{ fontFamily: 'serif' }}>حسنة</h1>
        <p className="text-gray-700 leading-relaxed">تم إيقاف لوحة الإدارة هذه، وانتقلت إدارة المحتوى إلى اللوحة الجديدة.</p>
        {panelUrl && (
          <a href={panelUrl} className="mt-6 block w-full bg-[#1B2E5E] text-white py-3 rounded-full font-semibold hover:bg-[#24407f] transition">
            الانتقال إلى اللوحة الجديدة
          </a>
        )}
      </div>
    </main>
  );
}
