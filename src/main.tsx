import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import { registerPyodideServiceWorker } from './utils/serviceWorker';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Không tìm thấy phần tử #root để khởi chạy ứng dụng.');
}

function renderFatalBootFallback(title: string, detail: string): void {
  if (!rootElement || rootElement.childElementCount > 0) {
    return;
  }
  const wrapper = document.createElement('div');
  wrapper.setAttribute('data-testid', 'fatal-boot-fallback');
  wrapper.style.cssText =
    'min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#181818;color:#e8eaed;font-family:sans-serif;';

  const card = document.createElement('div');
  card.style.cssText =
    'max-width:560px;width:100%;border:1px solid rgba(255,255,255,0.14);border-radius:14px;padding:20px;background:#202124;';

  const heading = document.createElement('h1');
  heading.textContent = title;
  heading.style.cssText = 'margin:0 0 8px 0;font-size:16px;font-weight:700;';

  const pre = document.createElement('pre');
  pre.textContent = detail;
  pre.style.cssText =
    'margin:0 0 14px 0;padding:10px;border-radius:8px;background:#181818;color:#f28b82;font-size:12px;white-space:pre-wrap;word-break:break-word;';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = 'Tải lại trang';
  btn.style.cssText =
    'padding:8px 14px;border:none;border-radius:8px;background:#f9ab00;color:#181818;font-weight:600;cursor:pointer;';
  btn.onclick = () => window.location.reload();

  card.appendChild(heading);
  card.appendChild(pre);
  card.appendChild(btn);
  wrapper.appendChild(card);
  rootElement.appendChild(wrapper);
}

window.addEventListener('error', (event) => {
  const detail =
    event.error instanceof Error
      ? event.error.stack || event.error.message
      : event.message || 'Unknown window error';
  renderFatalBootFallback('Lỗi khởi chạy ứng dụng', detail);
});

window.addEventListener('unhandledrejection', (event) => {
  const reason = event.reason;
  const detail =
    reason instanceof Error ? reason.stack || reason.message : String(reason);
  renderFatalBootFallback('Lỗi bất đồng bộ chưa được xử lý', detail);
});

registerPyodideServiceWorker();

createRoot(rootElement).render(
  <StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </StrictMode>,
);
