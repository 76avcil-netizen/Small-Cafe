import { RefreshCw, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from './Button';

interface AppVersion {
  app?: string;
  version?: string;
  buildId?: string;
  builtAt?: string;
}

const versionUrl = '/version.json';
const checkIntervalMs = 60_000;

export function AppUpdateNotice() {
  const initialBuildId = useRef<string | null>(null);
  const [isUpdateAvailable, setIsUpdateAvailable] = useState(false);
  const [latestVersion, setLatestVersion] = useState<AppVersion | null>(null);

  useEffect(() => {
    let isMounted = true;
    let timer: number | undefined;

    async function checkVersion() {
      try {
        const response = await fetch(`${versionUrl}?t=${Date.now()}`, {
          cache: 'no-store',
          headers: { Accept: 'application/json' },
        });

        if (!response.ok) {
          return;
        }

        const version = (await response.json()) as AppVersion;
        if (!version.buildId || version.buildId === 'local-dev') {
          return;
        }

        if (!initialBuildId.current) {
          initialBuildId.current = version.buildId;
          return;
        }

        if (isMounted && version.buildId !== initialBuildId.current) {
          setLatestVersion(version);
          setIsUpdateAvailable(true);
        }
      } catch {
        // Version checks must never interrupt restaurant operations.
      }
    }

    void checkVersion();
    timer = window.setInterval(() => void checkVersion(), checkIntervalMs);

    return () => {
      isMounted = false;
      if (timer) {
        window.clearInterval(timer);
      }
    };
  }, []);

  if (!isUpdateAvailable) {
    return null;
  }

  return (
    <div className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-2xl border border-primary/40 bg-card p-3 text-white shadow-2xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-bold">Yeni sürüm hazır</p>
          <p className="mt-1 text-xs leading-5 text-muted">
            {latestVersion?.version ? `v${latestVersion.version} yayında. ` : ''}
            En güncel ekranları almak için sayfayı yenileyin.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button className="h-9 px-3" icon={<RefreshCw size={16} />} type="button" onClick={() => window.location.reload()}>
            Yenile
          </Button>
          <Button
            aria-label="Güncelleme bildirimini kapat"
            className="h-9 w-9 px-0"
            type="button"
            variant="secondary"
            onClick={() => setIsUpdateAvailable(false)}
          >
            <X size={16} />
          </Button>
        </div>
      </div>
    </div>
  );
}
