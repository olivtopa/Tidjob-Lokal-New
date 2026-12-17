import React, { useEffect, useState } from 'react';
import { ReportItem } from '../types';
import { API_BASE_URL } from '../constants';
import { formatRelativeDate } from '../utils/formatters';

const ModerationQueuePanel: React.FC = () => {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('jwtToken');
      const res = await fetch(`${API_BASE_URL}/admin/reports`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const data = await res.json();
        setReports(Array.isArray(data) ? data : []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const updateReportStatus = async (reportId: string, status: 'resolved' | 'dismissed') => {
    setBusyId(reportId);
    try {
      const token = localStorage.getItem('jwtToken');
      const res = await fetch(`${API_BASE_URL}/admin/reports/${encodeURIComponent(reportId)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setReports((prev) => prev.map((r) => (String(r.id) === String(reportId) ? { ...r, status } : r)));
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleSuspendTarget = async (report: ReportItem) => {
    if (report.targetType !== 'profile') return;
    if (!window.confirm(`Suspendre / réactiver le compte #${report.targetId} (${report.targetTitle || ''}) ?`)) return;
    setBusyId(report.id);
    try {
      const token = localStorage.getItem('jwtToken');
      const res = await fetch(`${API_BASE_URL}/admin/users/${encodeURIComponent(report.targetId)}/suspend`, {
        method: 'PUT',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const data = await res.json();
        alert(data.isSuspended ? 'Compte suspendu.' : 'Compte réactivé.');
        await updateReportStatus(report.id, 'resolved');
      }
    } finally {
      setBusyId(null);
    }
  };

  const pendingCount = reports.filter((r) => r.status === 'pending').length;

  return (
    <section className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 mt-8">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-extrabold text-gray-900 text-lg">File de modération</h3>
          <p className="text-xs text-gray-500">
            Signalements d'annonces et de profils ({pendingCount} en attente)
          </p>
        </div>
        <button
          type="button"
          onClick={fetchReports}
          className="text-xs font-bold text-teal-600 hover:underline"
        >
          Actualiser
        </button>
      </div>

      {loading ? (
        <p className="text-xs text-gray-400">Chargement des signalements...</p>
      ) : reports.length === 0 ? (
        <p className="text-sm text-gray-500 bg-slate-50 rounded-2xl p-4">
          Aucun signalement en attente. Tout est propre !
        </p>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <div
              key={report.id}
              className="p-4 rounded-2xl border border-slate-100 bg-slate-50/70 space-y-2"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-gray-200 text-gray-700">
                    {report.targetType} #{report.targetId}
                  </span>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded ${
                      report.status === 'pending'
                        ? 'bg-red-100 text-red-700'
                        : report.status === 'resolved'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {report.status}
                  </span>
                </div>
                <span className="text-xs text-gray-400">{formatRelativeDate(report.createdAt)}</span>
              </div>

              {report.targetTitle && (
                <p className="text-sm font-bold text-gray-800">{report.targetTitle}</p>
              )}
              <p className="text-xs text-gray-700 whitespace-pre-line">{report.reason}</p>
              {report.reporterEmail && (
                <p className="text-[11px] text-gray-400">Signalé par : {report.reporterEmail}</p>
              )}

              {report.status === 'pending' && (
                <div className="flex items-center gap-2 pt-1 flex-wrap">
                  <button
                    type="button"
                    disabled={busyId === report.id}
                    onClick={() => updateReportStatus(report.id, 'resolved')}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                  >
                    Marquer traité
                  </button>
                  <button
                    type="button"
                    disabled={busyId === report.id}
                    onClick={() => updateReportStatus(report.id, 'dismissed')}
                    className="px-3 py-1.5 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs font-semibold"
                  >
                    Classer sans suite
                  </button>
                  {report.targetType === 'profile' && (
                    <button
                      type="button"
                      disabled={busyId === report.id}
                      onClick={() => handleSuspendTarget(report)}
                      className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
                    >
                      Suspendre le compte
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default ModerationQueuePanel;
