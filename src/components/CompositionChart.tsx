import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { FullAnalysisResult, Nucleotide } from '../types';

interface CompositionChartProps {
  analysis: FullAnalysisResult;
}

const BASES: Nucleotide[] = ['A', 'T', 'G', 'C'];

export const CompositionChart: React.FC<CompositionChartProps> = ({ analysis }) => {
  const { statsA, statsB, labelA, labelB } = analysis;

  const baseDistributionData = useMemo(
    () =>
      BASES.map((base) => ({
        base,
        [labelA]: Number(statsA.percentages[base].toFixed(2)),
        [labelB]: Number(statsB.percentages[base].toFixed(2)),
        countA: statsA.counts[base],
        countB: statsB.counts[base],
      })),
    [statsA, statsB, labelA, labelB]
  );

  const gcAtData = useMemo(
    () => [
      {
        metric: 'GC Content (%)',
        [labelA]: Number(statsA.gcContent.toFixed(2)),
        [labelB]: Number(statsB.gcContent.toFixed(2)),
      },
      {
        metric: 'AT Content (%)',
        [labelA]: Number(statsA.atContent.toFixed(2)),
        [labelB]: Number(statsB.atContent.toFixed(2)),
      },
    ],
    [statsA, statsB, labelA, labelB]
  );

  return (
    <div className="space-y-6">
      {/* Charts Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Nucleotide Distribution Bar Chart */}
        <div className="sci-panel p-5 space-y-4">
          <div className="border-b border-slate-800/80 pb-3">
            <h3 className="font-display text-xs uppercase tracking-widest text-slate-100">
              NUCLEOTIDE DISTRIBUTION (%)
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Relative frequency of Adenine, Thymine, Guanine, and Cytosine.
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={baseDistributionData} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
                <CartesianGrid stroke="rgba(148,163,184,0.1)" strokeDasharray="3 3" />
                <XAxis
                  dataKey="base"
                  stroke="#94A3B8"
                  tick={{ fill: '#E6EDF3', fontFamily: 'Space Mono', fontSize: 12 }}
                />
                <YAxis
                  stroke="#94A3B8"
                  unit="%"
                  tick={{ fill: '#94A3B8', fontFamily: 'Space Mono', fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0D1117',
                    borderColor: 'rgba(49, 184, 255, 0.4)',
                    fontFamily: 'Space Mono',
                    fontSize: '12px',
                    color: '#E6EDF3',
                  }}
                />
                <Legend wrapperStyle={{ fontFamily: 'Space Mono', fontSize: '11px' }} />
                <Bar dataKey={labelA} fill="#31B8FF" radius={[2, 2, 0, 0]} />
                <Bar dataKey={labelB} fill="#A970FF" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* GC vs AT Comparison */}
        <div className="sci-panel p-5 space-y-4">
          <div className="border-b border-slate-800/80 pb-3">
            <h3 className="font-display text-xs uppercase tracking-widest text-slate-100">
              GC vs AT CONTENT COMPARISON
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              GC% = ((G + C) / Total) × 100 | AT% = ((A + T) / Total) × 100
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gcAtData} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
                <CartesianGrid stroke="rgba(148,163,184,0.1)" strokeDasharray="3 3" />
                <XAxis
                  dataKey="metric"
                  stroke="#94A3B8"
                  tick={{ fill: '#E6EDF3', fontFamily: 'Space Mono', fontSize: 11 }}
                />
                <YAxis
                  stroke="#94A3B8"
                  domain={[0, 100]}
                  unit="%"
                  tick={{ fill: '#94A3B8', fontFamily: 'Space Mono', fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0D1117',
                    borderColor: 'rgba(57, 255, 136, 0.4)',
                    fontFamily: 'Space Mono',
                    fontSize: '12px',
                    color: '#E6EDF3',
                  }}
                />
                <Legend wrapperStyle={{ fontFamily: 'Space Mono', fontSize: '11px' }} />
                <Bar dataKey={labelA} fill="#39FF88" radius={[2, 2, 0, 0]} />
                <Bar dataKey={labelB} fill="#FF3D9A" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Side-by-Side Numerical Breakdown */}
      <div className="sci-panel p-5 space-y-4">
        <h3 className="font-display text-xs uppercase tracking-widest text-slate-100">
          SIDE-BY-SIDE NUCLEOTIDE TELEMETRY
        </h3>
        <div
          tabIndex={0}
          role="region"
          aria-label="Nucleotide composition statistics table"
          className="overflow-x-auto"
        >
          <table className="w-full text-left border-collapse font-mono-tech text-xs">
            <thead className="bg-[#0D1117] border-b border-slate-800 text-[11px] text-slate-400">
              <tr>
                <th className="py-2.5 px-3">METRIC</th>
                <th className="py-2.5 px-3 text-[#31B8FF]">{labelA} (COUNT)</th>
                <th className="py-2.5 px-3 text-[#31B8FF]">{labelA} (%)</th>
                <th className="py-2.5 px-3 text-[#A970FF]">{labelB} (COUNT)</th>
                <th className="py-2.5 px-3 text-[#A970FF]">{labelB} (%)</th>
                <th className="py-2.5 px-3">DELTA (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {BASES.map((b) => {
                const delta = statsB.percentages[b] - statsA.percentages[b];
                return (
                  <tr key={b} className="hover:bg-[#0D1117]/70">
                    <td className="py-2 px-3 font-bold text-slate-100">Base {b}</td>
                    <td className="py-2 px-3 text-slate-200">{statsA.counts[b]}</td>
                    <td className="py-2 px-3 text-slate-300">
                      {statsA.percentages[b].toFixed(2)}%
                    </td>
                    <td className="py-2 px-3 text-slate-200">{statsB.counts[b]}</td>
                    <td className="py-2 px-3 text-slate-300">
                      {statsB.percentages[b].toFixed(2)}%
                    </td>
                    <td
                      className={`py-2 px-3 ${
                        delta >= 0 ? 'text-[#39FF88]' : 'text-[#FF3D9A]'
                      }`}
                    >
                      {delta >= 0 ? `+${delta.toFixed(2)}%` : `${delta.toFixed(2)}%`}
                    </td>
                  </tr>
                );
              })}
              <tr className="bg-[#0D1117]/40 font-bold">
                <td className="py-2.5 px-3 text-[#39FF88]">GC CONTENT</td>
                <td className="py-2.5 px-3 text-slate-200">
                  {statsA.counts.G + statsA.counts.C}
                </td>
                <td className="py-2.5 px-3 text-[#39FF88]">{statsA.gcContent.toFixed(2)}%</td>
                <td className="py-2.5 px-3 text-slate-200">
                  {statsB.counts.G + statsB.counts.C}
                </td>
                <td className="py-2.5 px-3 text-[#39FF88]">{statsB.gcContent.toFixed(2)}%</td>
                <td className="py-2.5 px-3 text-slate-300">
                  {(statsB.gcContent - statsA.gcContent >= 0 ? '+' : '') +
                    (statsB.gcContent - statsA.gcContent).toFixed(2)}
                  %
                </td>
              </tr>
              <tr className="bg-[#0D1117]/40 font-bold">
                <td className="py-2.5 px-3 text-[#FF3D9A]">AT CONTENT</td>
                <td className="py-2.5 px-3 text-slate-200">
                  {statsA.counts.A + statsA.counts.T}
                </td>
                <td className="py-2.5 px-3 text-[#FF3D9A]">{statsA.atContent.toFixed(2)}%</td>
                <td className="py-2.5 px-3 text-slate-200">
                  {statsB.counts.A + statsB.counts.T}
                </td>
                <td className="py-2.5 px-3 text-[#FF3D9A]">{statsB.atContent.toFixed(2)}%</td>
                <td className="py-2.5 px-3 text-slate-300">
                  {(statsB.atContent - statsA.atContent >= 0 ? '+' : '') +
                    (statsB.atContent - statsA.atContent).toFixed(2)}
                  %
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
