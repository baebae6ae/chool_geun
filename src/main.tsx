import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles.css';
import './plush.css';
import './tabs.css';
import { isNative } from './platform';
import { ErrorBoundary } from './components/ErrorBoundary';
import { lookOf, warmLook } from './components/hamster/looks';
import { decodeAll, keepPacks, openPack, within } from './pack';
import { getState } from './store';

const Gallery = lazy(() => import('./dev/Gallery').then((m) => ({ default: m.Gallery })));
const Diag = lazy(() => import('./dev/Diag').then((m) => ({ default: m.Diag })));
const TheaterDev = lazy(() => import('./dev/TheaterDev').then((m) => ({ default: m.TheaterDev })));
const PaydayDev = lazy(() => import('./dev/PaydayDev').then((m) => ({ default: m.PaydayDev })));
const DragonDev = lazy(() => import('./dev/DragonDev').then((m) => ({ default: m.DragonDev })));
const Promo = lazy(() => import('./dev/Promo').then((m) => ({ default: m.Promo })));
const Shorts = lazy(() => import('./dev/Shorts').then((m) => ({ default: m.Shorts })));
const Finds = lazy(() => import('./dev/Finds').then((m) => ({ default: m.Finds })));
const params = new URLSearchParams(location.search);
const isGallery = params.has('gallery');
const isDiag = params.has('diag');
const isTheater = params.has('theater');
const isDragon = params.has('dragon');
const isPayday = params.has('payday');
const isPromo = params.has('promo');
const isShorts = params.has('shorts');
const isFinds = params.has('finds');

const page = (

  <StrictMode>
    {isGallery || isDiag || isTheater || isDragon || isPayday || isPromo || isShorts || isFinds ? (
      <Suspense>{isFinds ? <Finds /> : isShorts ? <Shorts /> : isPromo ? <Promo /> : isDiag ? <Diag /> : isTheater ? <TheaterDev /> : isDragon ? <DragonDev /> : isPayday ? <PaydayDev /> : <Gallery />}</Suspense>
    ) : (
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    )}
  </StrictMode>
);

/** 첫 화면 그림이 다 풀릴 때까지 그림만 숨겼다가(styles.css의 art-wait) 한꺼번에 보여준다. 글자와 숫자는 바로 보인다 */
async function start() {
  const root = document.documentElement;
  const { species, color } = getState().custom;
  const look = warmLook(lookOf(species ?? 'hamster', color));
  const saved = await within(openPack('main', true), 1200);
  if (saved) await within(look, 400);
  root.classList.add('art-wait');
  createRoot(document.getElementById('root')!).render(page);
  await new Promise((ok) => setTimeout(ok, 30));
  const shown = [...document.querySelectorAll<SVGImageElement | HTMLImageElement>('#root image, #root img')].map((e) => e.getAttribute('href') ?? e.getAttribute('src') ?? '');
  await within(Promise.all([look, decodeAll(shown)]), saved ? 800 : 2500);
  root.classList.remove('art-wait');
  setTimeout(() => void keepPacks().catch(() => {}), 1500);
}
void start();

if ('serviceWorker' in navigator && import.meta.env.PROD && !isNative) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
