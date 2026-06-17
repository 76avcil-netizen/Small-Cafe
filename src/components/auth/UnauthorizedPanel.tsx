interface UnauthorizedPanelProps {
  message?: string;
}

export function UnauthorizedPanel({ message = 'Bu işlem için platform yetkiniz yok.' }: UnauthorizedPanelProps) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="max-w-lg rounded-2xl border border-line bg-card p-6 text-center shadow-soft">
        <p className="text-sm font-semibold text-primary">Yetki kontrolü</p>
        <h2 className="mt-2 text-2xl font-bold text-white">Bu sayfa için yetkiniz yok</h2>
        <p className="mt-3 text-sm leading-6 text-muted">{message}</p>
      </div>
    </div>
  );
}
