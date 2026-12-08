const native = () => Boolean(window.Capacitor?.isNativePlatform());
let registration;

export function installedPwa() {
  return (
    !native() &&
    'serviceWorker' in navigator &&
    (matchMedia('(display-mode: standalone)').matches || navigator.standalone === true)
  );
}

export async function registerWorker() {
  if (native() || !('serviceWorker' in navigator)) return;
  registration = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
  return registration;
}

function waitForState(worker, states) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => finish(Error('Update timed out. Try again when online.')),
      60000
    );
    function finish(error) {
      clearTimeout(timer);
      worker.removeEventListener('statechange', check);
      if (error) reject(error);
      else resolve();
    }
    function check() {
      if (states.includes(worker.state)) finish();
      else if (worker.state === 'redundant')
        finish(Error('Update could not finish. Please retry.'));
    }
    worker.addEventListener('statechange', check);
    check();
  });
}

export async function checkForUpdate(confirmReload) {
  const reg = registration ?? (await registerWorker());
  try {
    await reg.update();
  } catch {
    if (!reg.waiting) return 'Could not check for updates. Check your connection and retry.';
  }
  const worker = reg.installing ?? reg.waiting;
  if (!worker) return 'You have the latest version.';
  await waitForState(worker, ['installed', 'activating', 'activated']);
  if (!(await confirmReload())) return 'Update downloaded. Return here when ready to restart.';
  const activated = waitForState(worker, ['activated']);
  if (worker.state === 'installed') worker.postMessage({ type: 'activate-update' });
  await activated;
  location.reload();
  return 'Restarting tracker…';
}
