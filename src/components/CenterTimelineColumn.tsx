import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LineChart, MessageSquareWarning, ArrowRightLeft, ShieldCheck, AlertOctagon, Mic } from 'lucide-react';
import { LiveMicSnapshot, ScenarioDefinition, TranscriptTurn } from '../types/fraudDefense';

interface CenterTimelineColumnProps {
  scenario: ScenarioDefinition;
  currentSec: number;
  onSeekSecond: (sec: number) => void;
  threshold: number;
  micState: LiveMicSnapshot;
  micHistory: number[];
}

function formatMMSS(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const CenterTimelineColumn: React.FC<CenterTimelineColumnProps> = ({
  scenario,
  currentSec,
  onSeekSecond,
  threshold,
  micState,
  micHistory,
}) => {
  const [hoveredSec, setHoveredSec] = useState<number | null>(null);
  const transcriptContainerRef = useRef<HTMLDivElement | null>(null);
  const isMic = micState.isActive;

  const width = 640;
  const height = 210;
  const padLeft = 38;
  const padRight = 18;
  const padTop = 20;
  const padBottom = 28;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const toX = (sec: number) => padLeft + (sec / 60) * plotW;
  const toY = (score: number) => padTop + ((100 - score) / 100) * plotH;

  const chartSeries = useMemo(() => {
    if (isMic) {
      return micHistory.map((score, i) => ({
        second: i,
        riskScore: score,
        eventMarker: undefined,
      }));
    }
    return scenario.timeline.slice(0, currentSec + 1);
  }, [isMic, micHistory, scenario.timeline, currentSec]);

  const pathD = useMemo(() => {
    if (chartSeries.length === 0) return '';
    return chartSeries
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(pt.second).toFixed(1)} ${toY(pt.riskScore).toFixed(1)}`)
      .join(' ');
  }, [chartSeries]);

  const areaD = useMemo(() => {
    if (chartSeries.length === 0) return '';
    const first = chartSeries[0];
    const last = chartSeries[chartSeries.length - 1];
    return `${pathD} L ${toX(last.second).toFixed(1)} ${toY(0).toFixed(1)} L ${toX(first.second).toFixed(1)} ${toY(0).toFixed(1)} Z`;
  }, [pathD, chartSeries]);

  const thresholdY = toY(threshold);
  const latestPt = chartSeries[chartSeries.length - 1] ?? { second: 0, riskScore: 14 };
  const inspectSec = hoveredSec !== null ? hoveredSec : latestPt.second;
  const inspectPt = isMic
    ? { second: inspectSec, riskScore: micHistory[inspectSec] ?? latestPt.riskScore, eventMarker: undefined }
    : scenario.timeline[Math.min(inspectSec, scenario.timeline.length - 1)];

  const visibleTranscript: TranscriptTurn[] = useMemo(() => {
    if (isMic) return [];
    return scenario.transcript.filter((turn) => turn.timestampSec <= currentSec);
  }, [isMic, scenario.transcript, currentSec]);

  useEffect(() => {
    if (transcriptContainerRef.current && !isMic) {
      transcriptContainerRef.current.scrollTop = transcriptContainerRef.current.scrollHeight;
    }
  }, [visibleTranscript.length, isMic]);

  const strokeColor =
    latestPt.riskScore >= threshold
      ? '#DC2626'
      : latestPt.riskScore >= Math.max(32, threshold - 22)
        ? '#D97706'
        : '#0284C7';

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (isMic) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    const clampedSec = Math.round(Math.min(60, Math.max(0, ((relX - padLeft) / plotW) * 60)));
    onSeekSecond(clampedSec);
  };

  const handleSvgMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    const maxSec = isMic ? Math.max(0, micHistory.length - 1) : 60;
    const sec = Math.round(Math.min(maxSec, Math.max(0, ((relX - padLeft) / plotW) * 60)));
    setHoveredSec(sec);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Real-Time Rolling Risk Score Chart */}
      <section className="glass-panel rounded-xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <LineChart className="h-4 w-4 text-cyan-700" />
            <h3 className="text-sm font-semibold text-slate-900">
              Rolling Synthetic Risk Timeline
            </h3>
          </div>
          <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
            <span className="text-slate-500">
              {isMic ? `Sample #${inspectPt.second}` : `t = ${formatMMSS(inspectPt.second)}`}
            </span>
            <span
              className={`font-semibold ${
                inspectPt.riskScore >= threshold
                  ? 'text-red-600'
                  : inspectPt.riskScore >= Math.max(32, threshold - 22)
                    ? 'text-amber-700'
                    : 'text-cyan-700'
              }`}
            >
              Risk: {inspectPt.riskScore}%
            </span>
            <span className="text-slate-500">Gate: {threshold}%</span>
          </div>
        </div>

        <div className="relative rounded-lg border border-slate-200 bg-slate-50 p-2">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            onClick={handleSvgClick}
            onMouseMove={handleSvgMove}
            onMouseLeave={() => setHoveredSec(null)}
            className={`w-full h-auto select-none ${isMic ? 'cursor-crosshair' : 'cursor-pointer'}`}
            role="img"
            aria-label="Synthetic voice risk score timeline chart from 0 to 60 seconds"
          >
            <defs>
              <linearGradient id="riskAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={strokeColor} stopOpacity="0.24" />
                <stop offset="100%" stopColor={strokeColor} stopOpacity="0.02" />
              </linearGradient>
              <linearGradient id="breachAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#DC2626" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#DC2626" stopOpacity="0.06" />
              </linearGradient>
              <filter id="breachGlow" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="2.4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <clipPath id="aboveThresholdClip">
                <rect x={padLeft} y={0} width={plotW} height={Math.max(0, thresholdY)} />
              </clipPath>
            </defs>

            {/* Y-axis gridlines */}
            {[0, 25, 50, 75, 100].map((tick) => {
              const y = toY(tick);
              return (
                <g key={tick}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={width - padRight}
                    y2={y}
                    stroke="rgba(15,23,42,0.08)"
                    strokeWidth="1"
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    className="fill-slate-500 font-mono text-[10px]"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* X-axis second ticks */}
            {[0, 12, 24, 36, 48, 60].map((sec) => {
              const x = toX(sec);
              return (
                <g key={sec}>
                  <line
                    x1={x}
                    y1={padTop}
                    x2={x}
                    y2={height - padBottom}
                    stroke="rgba(15,23,42,0.06)"
                    strokeWidth="1"
                  />
                  <text
                    x={x}
                    y={height - 8}
                    textAnchor="middle"
                    className="fill-slate-500 font-mono text-[10px]"
                  >
                    {sec}s
                  </text>
                </g>
              );
            })}

            {/* Ghost future curve */}
            {!isMic && (
              <path
                d={scenario.timeline
                  .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(pt.second).toFixed(1)} ${toY(pt.riskScore).toFixed(1)}`)
                  .join(' ')}
                fill="none"
                stroke="rgba(100,116,139,0.28)"
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
            )}

            {/* Active risk area + line */}
            {areaD && <path d={areaD} fill="url(#riskAreaGrad)" />}
            {areaD && (
              <path
                d={areaD}
                fill="url(#breachAreaGrad)"
                clipPath="url(#aboveThresholdClip)"
              />
            )}
            {pathD && (
              <path
                d={pathD}
                fill="none"
                stroke={strokeColor}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            {pathD && (
              <path
                d={pathD}
                fill="none"
                stroke="#DC2626"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                clipPath="url(#aboveThresholdClip)"
                filter="url(#breachGlow)"
              />
            )}

            {/* Sensitivity Threshold Dashed Line */}
            <line
              x1={padLeft}
              y1={thresholdY}
              x2={width - padRight}
              y2={thresholdY}
              stroke="#D97706"
              strokeWidth="1.5"
              strokeDasharray="6 4"
            />
            <text
              x={width - padRight - 4}
              y={thresholdY - 5}
              textAnchor="end"
              className="fill-amber-700 font-mono text-[10px] font-semibold"
            >
              THRESHOLD {threshold}%
            </text>

            {/* Glowing Pulse Data Points for Threshold Breaches */}
            {chartSeries.map((pt, idx) => {
              if (pt.riskScore < threshold) return null;
              const cx = toX(pt.second);
              const cy = toY(pt.riskScore);
              const prevScore = idx > 0 ? chartSeries[idx - 1].riskScore : 0;
              const nextScore = idx < chartSeries.length - 1 ? chartSeries[idx + 1].riskScore : 0;
              const isCrossing = prevScore < threshold;
              const isLocalPeak = pt.riskScore >= prevScore && pt.riskScore > nextScore;
              const isLatest = idx === chartSeries.length - 1;
              const hasEvent = Boolean(pt.eventMarker);
              const showPulseHalo = isCrossing || isLocalPeak || isLatest || hasEvent || idx % 6 === 0;

              return (
                <g
                  key={`breach-${pt.second}`}
                  onClick={(e) => {
                    if (isMic) return;
                    e.stopPropagation();
                    onSeekSecond(pt.second);
                  }}
                  className={isMic ? 'pointer-events-none' : 'cursor-pointer'}
                >
                  {showPulseHalo && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r="6.5"
                      fill="rgba(220, 38, 38, 0.22)"
                      stroke="#DC2626"
                      strokeWidth="1.2"
                      className="svg-breach-halo"
                      style={{ animationDelay: `${(idx % 5) * 140}ms` }}
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={showPulseHalo ? 3.5 : 2.3}
                    fill="#DC2626"
                    stroke="#FFFFFF"
                    strokeWidth={showPulseHalo ? 1.1 : 0.7}
                    filter="url(#breachGlow)"
                    className={showPulseHalo ? 'svg-breach-core' : undefined}
                  />
                  <title>{`Threshold Breach at ${isMic ? `Sample #${pt.second}` : formatMMSS(pt.second)}: ${pt.riskScore}% (Gate ${threshold}%)`}</title>
                </g>
              );
            })}

            {/* Clickable Event Markers */}
            {!isMic &&
              scenario.timeline
                .filter((pt) => pt.eventMarker)
                .map((pt) => {
                  const cx = toX(pt.second);
                  const cy = toY(pt.riskScore);
                  const isRevealed = pt.second <= currentSec;
                  const exceedsThreshold = pt.riskScore >= threshold;
                  const markerFill =
                    exceedsThreshold || pt.eventMarker?.severity === 'critical'
                      ? '#DC2626'
                      : pt.eventMarker?.severity === 'caution'
                        ? '#D97706'
                        : '#0284C7';

                  return (
                    <g
                      key={pt.second}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSeekSecond(pt.second);
                      }}
                      className="cursor-pointer"
                    >
                      {isRevealed && exceedsThreshold && (
                        <circle
                          cx={cx}
                          cy={cy}
                          r="8"
                          fill="rgba(220, 38, 38, 0.22)"
                          stroke="#DC2626"
                          strokeWidth="1.5"
                          className="svg-breach-halo"
                        />
                      )}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isRevealed ? 6 : 4.5}
                        fill={markerFill}
                        fillOpacity={isRevealed ? 1 : 0.4}
                        stroke="#FFFFFF"
                        strokeWidth="2"
                        filter={isRevealed && exceedsThreshold ? 'url(#breachGlow)' : undefined}
                      />
                      <title>{`${formatMMSS(pt.second)} — ${pt.eventMarker?.label}: ${pt.eventMarker?.detail}`}</title>
                    </g>
                  );
                })}

            {/* Current Playhead */}
            {!isMic && (
              <line
                x1={toX(currentSec)}
                y1={padTop}
                x2={toX(currentSec)}
                y2={height - padBottom}
                stroke="#0F172A"
                strokeOpacity="0.35"
                strokeWidth="1.2"
              />
            )}

            {/* Hover crosshair */}
            {hoveredSec !== null && (
              <circle
                cx={toX(inspectPt.second)}
                cy={toY(inspectPt.riskScore)}
                r="4.5"
                fill="#FFFFFF"
                stroke={strokeColor}
                strokeWidth="2"
              />
            )}
          </svg>

          {/* Clickable Event Jump Pills */}
          {!isMic && (
            <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-2">
              <span className="text-[11px] text-slate-500">Key Events:</span>
              {scenario.timeline
                .filter((pt) => pt.eventMarker)
                .map((pt) => {
                  const isActive = currentSec === pt.second;
                  const ev = pt.eventMarker!;
                  const btnStyle =
                    ev.severity === 'critical'
                      ? 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                      : ev.severity === 'caution'
                        ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                        : 'border-cyan-200 bg-cyan-50 text-cyan-800 hover:bg-cyan-100';
                  return (
                    <button
                      key={pt.second}
                      type="button"
                      onClick={() => onSeekSecond(pt.second)}
                      className={`rounded px-2 py-1 font-mono text-[11px] border transition-colors cursor-pointer whitespace-nowrap ${btnStyle} ${
                        isActive ? 'ring-1 ring-slate-900' : ''
                      }`}
                    >
                      {formatMMSS(pt.second)} · {ev.label}
                    </button>
                  );
                })}
            </div>
          )}
        </div>
      </section>

      {/* Live Annotated Transcript Stream */}
      <section className="glass-panel flex flex-col rounded-xl p-4 flex-1 min-h-[340px]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <MessageSquareWarning className="h-4 w-4 text-cyan-700" />
            <h3 className="text-sm font-semibold text-slate-900">
              Live Annotated Transcript Stream
            </h3>
          </div>
          <span className="text-[11px] text-slate-500">
            {isMic ? 'Acoustic Telemetry Mode' : 'Click any turn to inspect timestamp'}
          </span>
        </div>

        <div
          ref={transcriptContainerRef}
          className="flex-1 space-y-2.5 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-3 max-h-[380px]"
        >
          {isMic ? (
            <div className="flex h-full min-h-[240px] flex-col items-center justify-center text-center px-4">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-cyan-200 bg-cyan-50 text-cyan-700">
                <Mic className="h-5 w-5" />
              </div>
              <p className="text-sm font-semibold text-slate-900">
                Live Microphone Acoustic Stream Active
              </p>
              <p className="mt-1 max-w-md text-xs text-slate-600 leading-relaxed">
                Speak into your microphone to observe real-time FFT spectrum density, vocal energy variance, and rolling synthetic risk scoring.
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3 font-mono text-xs tabular-nums">
                <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                  <div className="text-slate-500 text-[11px]">Input Level (RMS)</div>
                  <div className="text-cyan-700 font-semibold mt-0.5">{Math.round(micState.rmsLevel * 100)}%</div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                  <div className="text-slate-500 text-[11px]">Computed Risk</div>
                  <div
                    className={`font-semibold mt-0.5 ${
                      micState.riskScore >= threshold ? 'text-red-600' : 'text-cyan-700'
                    }`}
                  >
                    {micState.riskScore}%
                  </div>
                </div>
              </div>
            </div>
          ) : visibleTranscript.length === 0 ? (
            <div className="flex h-full min-h-[220px] flex-col items-center justify-center text-center text-xs text-slate-500">
              <p>Stream initialized at 00:00. Press Play Simulation or click any timeline marker to inspect dialogue.</p>
            </div>
          ) : (
            visibleTranscript.map((turn) => {
              const isSelectedTurn =
                Math.abs(currentSec - turn.timestampSec) <= 4 &&
                turn.timestampSec <= currentSec;
              const isCritical = turn.severity === 'critical' || turn.riskAtTime >= threshold;
              const isCaution = !isCritical && turn.severity === 'caution';

              const cardBorder = isCritical
                ? 'border-red-200 bg-red-50/80'
                : isCaution
                  ? 'border-amber-200 bg-amber-50/80'
                  : 'border-slate-200 bg-white';

              return (
                <button
                  key={turn.id}
                  type="button"
                  onClick={() => onSeekSecond(turn.timestampSec)}
                  className={`w-full text-left rounded-lg border p-3 transition-all hover:border-cyan-600 cursor-pointer ${cardBorder} ${
                    isSelectedTurn ? 'ring-1 ring-cyan-700' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono text-slate-500 tabular-nums">
                        {formatMMSS(turn.timestampSec)}
                      </span>
                      <span className="text-slate-300" aria-hidden="true">·</span>
                      <span
                        className={`font-semibold ${
                          turn.speakerRole === 'stage2_caller'
                            ? 'text-red-700'
                            : turn.speakerRole === 'agent'
                              ? 'text-cyan-800'
                              : 'text-slate-900'
                        }`}
                      >
                        {turn.speakerLabel}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 font-mono text-[11px] tabular-nums">
                      {isCritical ? (
                        <AlertOctagon className="h-3.5 w-3.5 text-red-600" />
                      ) : turn.speakerRole === 'stage2_caller' ? (
                        <ArrowRightLeft className="h-3.5 w-3.5 text-red-600" />
                      ) : (
                        <ShieldCheck className="h-3.5 w-3.5 text-cyan-700" />
                      )}
                      <span
                        className={
                          isCritical
                            ? 'text-red-700 font-semibold'
                            : isCaution
                              ? 'text-amber-700 font-semibold'
                              : 'text-cyan-700 font-semibold'
                        }
                      >
                        Risk {turn.riskAtTime}%
                      </span>
                    </div>
                  </div>

                  <p className="text-[13px] leading-relaxed text-slate-700">{turn.text}</p>

                  {turn.badges.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {turn.badges.map((badge) => {
                        const isThreatBadge =
                          badge.includes('HANDOFF') ||
                          badge.includes('BYPASS') ||
                          badge.includes('SYNTHETIC') ||
                          badge.includes('COERC') ||
                          badge.includes('TIMBRE') ||
                          badge.includes('FROZEN') ||
                          badge.includes('HOLD');
                        const isWarnBadge =
                          badge.includes('URGENCY') ||
                          badge.includes('CAUTION') ||
                          badge.includes('SECRECY') ||
                          badge.includes('PRETEXT');

                        const badgeColor = isThreatBadge
                          ? 'border-red-200 bg-red-50 text-red-700'
                          : isWarnBadge
                            ? 'border-amber-200 bg-amber-50 text-amber-800'
                            : 'border-cyan-200 bg-cyan-50 text-cyan-800';

                        return (
                          <span
                            key={badge}
                            className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold tracking-tight ${badgeColor}`}
                          >
                            [{badge}]
                          </span>
                        );
                      })}
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
};
