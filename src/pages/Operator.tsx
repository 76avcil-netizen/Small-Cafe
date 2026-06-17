import {
  Activity,
  AlertTriangle,
  Building2,
  Cable,
  CheckCircle2,
  Clock3,
  FileClock,
  KeyRound,
  ShieldCheck,
  UserRoundCog,
  Webhook,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { useAuthStore } from '../store/authStore';
import { useOperatorStore } from '../store/operatorStore';
import type { IntegrationEventStatus, IntegrationStatus, OperatorAuditLog } from '../types';
import { hasPermission } from '../utils/permissions';

export function Operator() {
  const restaurants = useOperatorStore((state) => state.restaurants);
  const events = useOperatorStore((state) => state.events);
  const auditLogs = useOperatorStore((state) => state.auditLogs);
  const isLoading = useOperatorStore((state) => state.isLoading);
  const error = useOperatorStore((state) => state.error);
  const dataSource = useOperatorStore((state) => state.dataSource);
  const loadOperatorDashboard = useOperatorStore((state) => state.loadOperatorDashboard);
  const role = useAuthStore((state) => state.profile?.role);
  const [notice, setNotice] = useState('');
  const [supportNote, setSupportNote] = useState('');
  const [alertStates, setAlertStates] = useState<Record<string, 'open' | 'reviewing' | 'resolved'>>({});
  const [versionInfo, setVersionInfo] = useState('Kontrol ediliyor');
  const canTestIntegration = role ? hasPermission(role, 'platform.test_integration') : false;
  const canRetryWebhook = role ? hasPermission(role, 'platform.retry_webhook') : false;
  const canAddSupportNote = role ? hasPermission(role, 'platform.add_support_note') : false;
  const canResolveAlert = role ? hasPermission(role, 'platform.resolve_alert') : false;
  const connectedCount = restaurants.reduce(
    (sum, restaurant) => sum + restaurant.integrations.filter((integration) => integration.status === 'connected').length,
    0,
  );
  const pendingCount = restaurants.reduce(
    (sum, restaurant) => sum + restaurant.integrations.filter((integration) => integration.status === 'pending').length,
    0,
  );
  const errorCount = restaurants.reduce(
    (sum, restaurant) => sum + restaurant.integrations.filter((integration) => integration.status === 'error').length,
    0,
  );
  const userCount = restaurants.reduce((sum, restaurant) => sum + restaurant.users, 0);
  const highRiskAuditCount = auditLogs.filter((log) => log.severity === 'high').length;
  const suspiciousEvents = events.filter((event) => event.status === 'error').length;
  const riskSignals = useMemo(() => [
    {
      id: 'operator-access',
      title: 'Yetki denemeleri',
      value: `${highRiskAuditCount}`,
      text: highRiskAuditCount > 0
        ? 'Platform operatörü yetkisi veya hassas işlem denemeleri kontrol bekliyor.'
        : 'Kritik yetki denemesi görünmüyor.',
      tone: highRiskAuditCount > 0 ? 'danger' : 'success',
    },
    {
      id: 'integration-errors',
      title: 'Entegrasyon sapması',
      value: `${suspiciousEvents + errorCount}`,
      text: suspiciousEvents + errorCount > 0
        ? 'Webhook veya API hesabı tarafında doğrulama hatası var.'
        : 'Webhook ve entegrasyon akışı sakin.',
      tone: suspiciousEvents + errorCount > 0 ? 'warning' : 'success',
    },
    {
      id: 'pending-onboarding',
      title: 'Bekleyen bağlantı',
      value: `${pendingCount}`,
      text: pendingCount > 0
        ? 'Bekleyen hesaplar tamamlanana kadar sipariş akışı manuel kontrol edilmeli.'
        : 'Bekleyen kanal bağlantısı yok.',
      tone: pendingCount > 0 ? 'warning' : 'success',
    },
  ] as const, [errorCount, highRiskAuditCount, pendingCount, suspiciousEvents]);

  useEffect(() => {
    void loadOperatorDashboard();
  }, [loadOperatorDashboard]);

  useEffect(() => {
    void fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' })
      .then((response) => response.json())
      .then((version) => setVersionInfo(`${version.version ?? 'v?'} · ${version.buildId ?? 'build yok'}`))
      .catch(() => setVersionInfo('Sürüm bilgisi alınamadı'));
  }, []);

  function showUnauthorized() {
    setNotice('Bu işlem için platform yetkiniz yok.');
  }

  function handleTestIntegration(provider: string) {
    if (!canTestIntegration) {
      showUnauthorized();
      return;
    }

    setNotice(`${provider} test bağlantısı kuyruğa alındı.`);
  }

  function handleRetryWebhook(eventId: string) {
    if (!canRetryWebhook) {
      showUnauthorized();
      return;
    }

    setNotice(`${eventId} webhook olayı retry kuyruğuna alındı.`);
  }

  function handleSaveSupportNote() {
    if (!canAddSupportNote) {
      showUnauthorized();
      return;
    }

    if (!supportNote.trim()) {
      setNotice('Destek notu boş olamaz.');
      return;
    }

    setNotice('Destek notu kaydedildi.');
    setSupportNote('');
  }

  function setAlertState(signalId: string, state: 'reviewing' | 'resolved') {
    if (!canResolveAlert) {
      showUnauthorized();
      return;
    }

    setAlertStates((current) => ({ ...current, [signalId]: state }));
    setNotice(state === 'reviewing' ? 'Uyarı incelemede olarak işaretlendi.' : 'Uyarı çözüldü olarak işaretlendi.');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
        <div>
          <p className="text-sm font-semibold text-primary">Platform operasyonu</p>
          <h2 className="mt-1 text-2xl font-bold text-white">Platform Operatör Paneli</h2>
          <p className="mt-1 max-w-3xl text-sm leading-6 text-muted">
            Restoran içi sipariş, masa ve kasa akışına girmeden hesapları, profil bağlantılarını ve dış kanal entegrasyonlarını takip edin.
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-card px-4 py-3">
          <p className="text-xs text-muted">Veri kaynağı</p>
          <strong className="mt-1 block text-sm text-white">{dataSource === 'supabase' ? 'Supabase' : 'Demo veri'}</strong>
        </div>
      </div>

      {error ? (
        <p className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-red-200">{error}</p>
      ) : null}
      {notice ? (
        <p className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-orange-100">{notice}</p>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <OperatorStat title="Restoran" value={`${restaurants.length}`} icon={Building2} helper="Aktif tenant" />
        <OperatorStat title="Kullanıcı" value={`${userCount}`} icon={UserRoundCog} helper="Bağlı profil" />
        <OperatorStat title="Bağlı API" value={`${connectedCount}`} icon={Cable} helper={`${pendingCount} bekleyen`} />
        <OperatorStat title="Uyarı" value={`${errorCount}`} icon={Activity} helper="Kontrol gereken" danger={errorCount > 0} />
        <OperatorStat title="Yüksek Risk" value={`${highRiskAuditCount}`} icon={ShieldCheck} helper="İşlem izi alarmı" danger={highRiskAuditCount > 0} />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.35fr_0.9fr]">
        <article className="rounded-2xl border border-line bg-card p-5 shadow-soft">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-white">Restoranlar ve Entegrasyonlar</h3>
              <p className="mt-1 text-sm text-muted">API hesaplarının işletme bazlı durum özeti</p>
            </div>
            <Badge tone={dataSource === 'supabase' ? 'success' : 'warning'}>
              {isLoading ? 'Yükleniyor' : dataSource === 'supabase' ? 'Canlı veri' : 'Demo iskelet'}
            </Badge>
          </div>

          <div className="mt-5 divide-y divide-line">
            {restaurants.map((restaurant) => (
              <div key={restaurant.id} className="grid gap-4 py-4 lg:grid-cols-[1fr_1.2fr] lg:items-center">
                <div>
                  <p className="font-bold text-white">{restaurant.name}</p>
                  <p className="mt-1 text-sm text-muted">{restaurant.city} · {restaurant.ownerEmail}</p>
                  <p className="mt-2 text-xs text-muted">{restaurant.users} kullanıcı bağlı</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {restaurant.integrations.length > 0 ? restaurant.integrations.map((integration) => (
                    <span
                      key={`${restaurant.id}-${integration.name}`}
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${getIntegrationClassName(integration.status)}`}
                    >
                      {getIntegrationIcon(integration.status)}
                      {integration.name}
                      <button
                        className="ml-1 rounded-full bg-black/20 px-2 py-0.5 text-[11px] text-white transition hover:bg-black/35"
                        type="button"
                        onClick={() => handleTestIntegration(integration.name)}
                      >
                        Test
                      </button>
                    </span>
                  )) : (
                    <span className="rounded-full border border-line bg-app px-3 py-1 text-xs font-semibold text-muted">Entegrasyon yok</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-2xl border border-line bg-card p-5 shadow-soft">
          <h3 className="text-lg font-bold text-white">Son Webhook Olayları</h3>
          <p className="mt-1 text-sm text-muted">Dış kanallardan gelen son sinyaller</p>
          <div className="mt-5 space-y-3">
            {events.length > 0 ? events.map((event) => (
              <div key={event.id} className="rounded-2xl border border-line bg-app p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-white">{event.provider}</p>
                    <p className="mt-1 text-xs text-muted">{event.restaurantName}</p>
                  </div>
                  <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${getEventClassName(event.status)}`}>
                    {event.receivedAt}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-5 text-stone-200">{event.title}</p>
                {event.status === 'error' ? (
                  <Button className="mt-3 h-8 px-3" type="button" variant="secondary" onClick={() => handleRetryWebhook(event.id)}>
                    Retry kuyruğuna al
                  </Button>
                ) : null}
              </div>
            )) : (
              <p className="rounded-2xl border border-line bg-app p-4 text-center text-sm text-muted">
                Henüz webhook olayı yok.
              </p>
            )}
          </div>
        </article>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <article className="rounded-2xl border border-line bg-card p-5 shadow-soft">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-white">Risk Sinyalleri</h3>
              <p className="mt-1 text-sm text-muted">İnsan hatası ve sistemi yanıltma denemeleri için hızlı kontrol</p>
            </div>
            <span className="rounded-2xl bg-primary/15 p-3 text-primary">
              <AlertTriangle size={20} />
            </span>
          </div>
          <div className="mt-5 space-y-3">
            {riskSignals.map((signal) => (
              <div key={signal.id} className="rounded-2xl border border-line bg-app p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-white">{signal.title}</p>
                    <p className="mt-1 text-sm leading-5 text-muted">{signal.text}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <Badge tone={alertStates[signal.id] === 'resolved' ? 'success' : signal.tone}>
                      {alertStates[signal.id] === 'reviewing' ? 'İncelemede' : alertStates[signal.id] === 'resolved' ? 'Çözüldü' : signal.value}
                    </Badge>
                    <div className="flex gap-2">
                      <button className="text-xs text-orange-200 hover:text-white" type="button" onClick={() => setAlertState(signal.id, 'reviewing')}>
                        İncele
                      </button>
                      <button className="text-xs text-green-200 hover:text-white" type="button" onClick={() => setAlertState(signal.id, 'resolved')}>
                        Çözüldü
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-2xl border border-line bg-card p-5 shadow-soft">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-white">Platform İşlem İzi</h3>
              <p className="mt-1 text-sm text-muted">Restoran, profil ve entegrasyon değişikliklerinin kaydı</p>
            </div>
            <Badge tone={highRiskAuditCount > 0 ? 'danger' : 'success'}>
              {highRiskAuditCount > 0 ? 'İnceleme gerekli' : 'Temiz'}
            </Badge>
          </div>
          <div className="mt-5 space-y-3">
            {auditLogs.length > 0 ? auditLogs.map((log) => (
              <AuditLogItem key={log.id} log={log} />
            )) : (
              <p className="rounded-2xl border border-line bg-app p-4 text-center text-sm text-muted">
                Henüz operatör işlem izi yok.
              </p>
            )}
          </div>
        </article>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <NextStep icon={KeyRound} title="Kimlik bilgileri" text="API anahtarları frontend'e gelmeden Supabase/Edge Function tarafında saklanacak." />
        <NextStep icon={Webhook} title="Webhook uçları" text="Platformlardan gelen bildirimler restoran bazlı olay kaydına düşecek." />
        <NextStep icon={FileClock} title="Değişiklik kilidi" text="Rol, credential ve restoran değişikliklerinde audit log zorunlu tutulacak." />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
        <article className="rounded-2xl border border-line bg-card p-5 shadow-soft">
          <h3 className="text-lg font-bold text-white">Destek Notu</h3>
          <p className="mt-1 text-sm text-muted">Restoran veya entegrasyon incelemesi için kısa operasyon notu ekleyin.</p>
          <textarea
            className="mt-4 min-h-28 w-full rounded-xl border border-line bg-app px-4 py-3 text-sm text-white outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20"
            placeholder="Örn. Yemeksepeti bağlantısı restoran sahibiyle teyit edilecek."
            value={supportNote}
            onChange={(event) => setSupportNote(event.target.value)}
          />
          <Button className="mt-3" type="button" onClick={handleSaveSupportNote}>
            Notu kaydet
          </Button>
        </article>

        <article className="rounded-2xl border border-line bg-card p-5 shadow-soft">
          <h3 className="text-lg font-bold text-white">Sistem Sağlığı</h3>
          <div className="mt-4 space-y-3">
            <HealthRow label="Build/version" value={versionInfo} />
            <HealthRow label="Veri kaynağı" value={dataSource === 'supabase' ? 'Supabase' : 'Demo veri'} />
            <HealthRow label="Webhook hataları" value={`${suspiciousEvents} olay`} />
            <HealthRow label="Entegrasyon uyarıları" value={`${errorCount} bağlantı`} />
          </div>
        </article>
      </section>
    </div>
  );
}

function HealthRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-line bg-app px-4 py-3 text-sm">
      <span className="text-muted">{label}</span>
      <strong className="text-right text-white">{value}</strong>
    </div>
  );
}

function OperatorStat({
  title,
  value,
  icon: Icon,
  helper,
  danger,
}: {
  title: string;
  value: string;
  icon: typeof Building2;
  helper: string;
  danger?: boolean;
}) {
  return (
    <article className="rounded-2xl border border-line bg-card p-5 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted">{title}</p>
          <strong className={`mt-2 block text-2xl ${danger ? 'text-red-200' : 'text-white'}`}>{value}</strong>
        </div>
        <span className={`rounded-2xl p-3 ${danger ? 'bg-danger/10 text-red-200' : 'bg-primary/15 text-primary'}`}>
          <Icon size={22} />
        </span>
      </div>
      <p className="mt-3 text-xs text-muted">{helper}</p>
    </article>
  );
}

function NextStep({ icon: Icon, title, text }: { icon: typeof KeyRound; title: string; text: string }) {
  return (
    <article className="rounded-2xl border border-line bg-card p-5 shadow-soft">
      <span className="inline-flex rounded-2xl bg-primary/15 p-3 text-primary">
        <Icon size={20} />
      </span>
      <h3 className="mt-4 text-base font-bold text-white">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-muted">{text}</p>
    </article>
  );
}

function AuditLogItem({ log }: { log: OperatorAuditLog }) {
  return (
    <div className="rounded-2xl border border-line bg-app p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-bold text-white">{log.restaurantName}</p>
            <Badge tone={getAuditSeverityTone(log.severity)}>{getAuditSeverityLabel(log.severity)}</Badge>
          </div>
          <p className="mt-2 text-sm leading-5 text-stone-200">{log.summary}</p>
        </div>
        <span className="text-xs font-semibold text-muted">{log.createdAt}</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted">
        <span>{log.operatorName}</span>
        <span>{log.action}</span>
        <span>{log.targetType}{log.targetId ? ` · ${log.targetId}` : ''}</span>
      </div>
    </div>
  );
}

function getIntegrationClassName(status: IntegrationStatus) {
  if (status === 'connected') {
    return 'border-success/30 bg-success/10 text-green-200';
  }

  if (status === 'error') {
    return 'border-danger/30 bg-danger/10 text-red-200';
  }

  if (status === 'disabled') {
    return 'border-line bg-app text-muted';
  }

  return 'border-primary/30 bg-primary/10 text-orange-200';
}

function getIntegrationIcon(status: IntegrationStatus) {
  if (status === 'connected') {
    return <CheckCircle2 size={14} />;
  }

  if (status === 'error') {
    return <Activity size={14} />;
  }

  return <Clock3 size={14} />;
}

function getEventClassName(status: IntegrationEventStatus) {
  if (status === 'success') {
    return 'border-success/30 bg-success/10 text-green-200';
  }

  if (status === 'error') {
    return 'border-danger/30 bg-danger/10 text-red-200';
  }

  return 'border-primary/30 bg-primary/10 text-orange-200';
}

function getAuditSeverityTone(severity: OperatorAuditLog['severity']) {
  if (severity === 'high') {
    return 'danger';
  }

  if (severity === 'medium') {
    return 'warning';
  }

  return 'success';
}

function getAuditSeverityLabel(severity: OperatorAuditLog['severity']) {
  if (severity === 'high') {
    return 'Yüksek';
  }

  if (severity === 'medium') {
    return 'Orta';
  }

  return 'Düşük';
}
