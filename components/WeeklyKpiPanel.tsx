import React, { useEffect, useState } from 'react';
import { API_BASE_URL } from '../constants';

interface WeeklyKpiData {
  periodDays: number;
  activeServicesCount: number;
  activeRequestsCount: number;
  servicesByCity: { name: string; count: number }[];
  servicesByCategory: { name: string; count: number }[];
  weekly: {
    searches: number;
    zeroResultSearches: number;
    zeroResultRate: number;
    matchRate: number;
    serviceViews: number;
    contactClicks: number;
    messagesSent: number;
    signups: number;
    alertsCreated: number;
    totalAlerts: number;
  };
}

const WeeklyKpiPanel: React.FC = () => {
  const [kpi, setKpi] = useState<WeeklyKpiData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchKpi = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('jwtToken');
      const res = await fetch(`${API_BASE_URL}/admin/weekly-kpi`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const data = await res.json();
        setKpi(data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKpi();
  }, []);

  return (
    <section className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 mt-8">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-extrabold text-gray-900 text-lg">Tableau de bord hebdomadaire (7 j)</h3>
          <p className="text-xs text-gray-500">
            Revue produit : liquidité locale, recherches sans résultat et conversions
          </p>
        </div>
        <button
          type="button"
          onClick={fetchKpi}
          className="text-xs font-bold text-teal-600 hover:underline"
        >
          Actualiser
        </button>
      </div>

      {loading || !kpi ? (
        <p className="text-xs text-gray-400">Calcul des indicateurs hebdomadaires...</p>
      ) : (
        <div className="space-y-5">
          {/* Core Funnel Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100">
              <p className="text-[11px] font-semibold text-gray-500">Recherches (7 j)</p>
              <p className="text-2xl font-extrabold text-gray-900 mt-1">{kpi.weekly.searches}</p>
              <p className="text-[11px] mt-1 font-semibold text-teal-700">
                {kpi.weekly.searches > 0
                  ? `${kpi.weekly.matchRate} % avec résultat (cible ≥ 70 %)`
                  : 'Aucune recherche enregistrée'}
              </p>
            </div>

            <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100">
              <p className="text-[11px] font-semibold text-gray-500">Sans résultat (7 j)</p>
              <p className="text-2xl font-extrabold text-red-600 mt-1">{kpi.weekly.zeroResultRate} %</p>
              <p className="text-[11px] text-gray-500 mt-1">
                {kpi.weekly.zeroResultSearches} recherche(s) vide(s)
              </p>
            </div>

            <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100">
              <p className="text-[11px] font-semibold text-gray-500">Vues & Contacts (7 j)</p>
              <p className="text-2xl font-extrabold text-gray-900 mt-1">
                {kpi.weekly.serviceViews} / {kpi.weekly.contactClicks}
              </p>
              <p className="text-[11px] text-gray-500 mt-1">
                {kpi.weekly.messagesSent} message(s) envoyé(s)
              </p>
            </div>

            <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100">
              <p className="text-[11px] font-semibold text-gray-500">Alertes & Inscriptions</p>
              <p className="text-2xl font-extrabold text-teal-700 mt-1">
                {kpi.weekly.alertsCreated} / {kpi.weekly.signups}
              </p>
              <p className="text-[11px] text-gray-500 mt-1">
                {kpi.weekly.totalAlerts} alerte(s) active(s) au total
              </p>
            </div>
          </div>

          {/* Active Supply Breakdown by City & Category */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-50/70 rounded-2xl p-4 border border-slate-100">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2.5">
                Offres actives par ville ({kpi.activeServicesCount})
              </p>
              {kpi.servicesByCity.length > 0 ? (
                <ul className="space-y-1.5 text-xs">
                  {kpi.servicesByCity.map((row) => (
                    <li key={row.name} className="flex items-center justify-between">
                      <span className="text-gray-700 font-medium truncate">{row.name}</span>
                      <span className="font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full">
                        {row.count}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-gray-400">Aucune offre active.</p>
              )}
            </div>

            <div className="bg-slate-50/70 rounded-2xl p-4 border border-slate-100">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2.5">
                Offres actives par catégorie
              </p>
              {kpi.servicesByCategory.length > 0 ? (
                <ul className="space-y-1.5 text-xs">
                  {kpi.servicesByCategory.map((row) => (
                    <li key={row.name} className="flex items-center justify-between">
                      <span className="text-gray-700 font-medium truncate">{row.name}</span>
                      <span className="font-bold text-gray-800 bg-gray-200 px-2 py-0.5 rounded-full">
                        {row.count}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-gray-400">Aucune offre active.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default WeeklyKpiPanel;
