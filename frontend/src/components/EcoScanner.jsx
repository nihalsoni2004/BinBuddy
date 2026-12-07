import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const SUPPORTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export default function EcoScanner({ role }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!preview) return undefined;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  function chooseFile(event) {
    const selected = event.target.files?.[0];
    event.target.value = '';
    setResult(null);
    setError('');
    if (!selected) return;
    if (!SUPPORTED_TYPES.includes(selected.type)) {
      setFile(null);
      setPreview('');
      setError('Choose a JPEG, PNG, or WebP image.');
      return;
    }
    if (selected.size > MAX_IMAGE_BYTES) {
      setFile(null);
      setPreview('');
      setError('Image must be 10 MB or smaller.');
      return;
    }
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  }

  async function scan() {
    if (!file || loading) return;
    setLoading(true);
    setError('');
    setResult(null);
    const body = new FormData();
    body.append('image', file);
    try {
      const response = await api.post('/ecoscanner/scan', body, { timeout: 120000 });
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message
        || 'Could not scan the image. Check that the scanner model service is running.');
    } finally {
      setLoading(false);
    }
  }

  function handleUseCategory(category) {
    sessionStorage.setItem('ecoscannerCategory', category);
    navigate('/dashboard');
  }

  return (
    <div className="fixed bottom-[5.25rem] right-5 z-50">
      {open && (
        <section aria-label="EcoScanner waste image scanner" className="mb-3 flex max-h-[min(680px,calc(100dvh-150px))] w-[min(410px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-surface-border bg-white shadow-lift">
          <header className="bg-mesh-brand px-4 py-3.5 text-white">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="m-0 text-base font-extrabold">EcoScanner</h2>
                <p className="mb-0 mt-0.5 text-[11px] text-white/85">Detect several visible waste items</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close EcoScanner" className="rounded-lg px-2 py-1 text-lg text-white/90 hover:bg-white/15">×</button>
            </div>
          </header>

          <div className="space-y-3 overflow-y-auto bg-surface-soft p-3.5">
            <label className="block cursor-pointer rounded-xl border border-dashed border-brand-300 bg-white p-3 text-center text-[12px] font-semibold text-brand-800 hover:bg-brand-50">
              {file ? 'Choose a different image' : 'Choose a waste photo'}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseFile} className="sr-only" />
            </label>

            {preview && <img src={preview} alt="Selected waste to scan" className="max-h-40 w-full rounded-xl bg-white object-contain" />}

            <button type="button" onClick={scan} disabled={!file || loading} className="w-full rounded-xl bg-brand-700 px-4 py-2.5 text-[13px] font-bold text-white hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-50">
              {loading ? 'Scanning image… first scan may take longer' : 'Scan image'}
            </button>

            {error && <p role="alert" className="mb-0 rounded-lg bg-rose-50 px-3 py-2 text-[12px] text-rose-700">{error}</p>}

            {result && (
              <div className="space-y-3">
                {result.annotatedImage && <img src={`data:${result.annotatedImageMimeType || 'image/jpeg'};base64,${result.annotatedImage}`} alt="Waste scan with detected objects marked" className="w-full rounded-xl bg-white" />}
                {result.recommendations?.length ? (
                  <div className="space-y-2">
                    <h3 className="m-0 text-[13px] font-bold text-ink-800">Suggested pickup categories</h3>
                    {result.recommendations.map((item) => (
                      <div key={item.label} className="flex items-center justify-between gap-3 rounded-xl border border-surface-border bg-white p-3">
                        <div>
                          <div className="text-[13px] font-bold text-ink-800">{item.category}</div>
                          <div className="text-[11px] text-ink-500">{item.count} item{item.count === 1 ? '' : 's'} detected · {Math.round(item.confidence * 100)}% confidence</div>
                        </div>
                        {role === 'CITIZEN' && <button type="button" onClick={() => handleUseCategory(item.category)} className="shrink-0 rounded-lg bg-brand-700 px-3 py-2 text-[11px] font-bold text-white hover:bg-brand-800">Use for booking</button>}
                      </div>
                    ))}
                  </div>
                ) : <p className="mb-0 rounded-xl bg-white p-3 text-[12px] text-ink-600">No supported waste was detected confidently. Try a clearer photo or choose a category manually.</p>}
                <ul className="mb-0 list-disc space-y-1 pl-5 text-[10.5px] leading-relaxed text-ink-500">
                  {(result.warnings || []).map((warning, index) => <li key={index}>{warning}</li>)}
                </ul>
              </div>
            )}
          </div>

          <p className="mb-0 border-t border-surface-border bg-white px-3 py-2 text-[10px] leading-relaxed text-ink-400">
            The image is processed by the local scanner service and is not saved by EcoScanner. Results are suggestions; check special waste manually.
          </p>
        </section>
      )}
      <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={open ? 'Close EcoScanner' : 'Open EcoScanner'} className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-700 text-2xl text-white shadow-lift transition hover:-translate-y-0.5 hover:bg-brand-800">
        {open ? '×' : '📷'}
      </button>
    </div>
  );
}
