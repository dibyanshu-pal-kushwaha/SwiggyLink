'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import {
  Activity,
  CheckCircle2,
  Cpu,
  Layers,
  PlayCircle,
  Server,
  ShieldCheck,
} from 'lucide-react';
import { GUIDED_STEPS } from '@/components/AppShell';
import { useCampusLink } from '@/lib/store/campuslink-store';

export default function WalkthroughPage() {
  const router = useRouter();
  const {
    mcpMode,
    setMcpMode,
    mcpLogs,
    startGuidedDemo,
    setGuidedStepIndex,
    pushToast,
  } = useCampusLink();

  const handleLaunchGuided = (stepIdx = 0) => {
    startGuidedDemo();
    setGuidedStepIndex(stepIdx);
    router.push(GUIDED_STEPS[stepIdx].route);
  };

  const handleToggleMode = (nextMode: 'mock' | 'live') => {
    setMcpMode(nextMode);
    if (nextMode === 'live') {
      pushToast({
        title: 'Switched to LIVE MCP Mode (Unconfigured)',
        description:
          'No OAuth 2.1 PKCE token is configured; live calls will report an honest error instead of faking data.',
        variant: 'warning',
      });
    } else {
      pushToast({
        title: 'Switched to DEMO MCP Mode',
        description: 'Using local MockFoodProvider with simulated responses.',
        variant: 'success',
      });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#FC8019]">
            Demo Walkthrough &amp; Architecture
          </span>
          <h1 className="text-2xl font-bold text-[#202124] mt-1">
            Interactive Product Walkthrough &amp; MCP Activity
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Preloaded story: A residential campus student wants vegetarian dinner below ₹150.
          </p>
        </div>

        <button
          onClick={() => handleLaunchGuided(0)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FC8019] hover:bg-[#e5700f] text-white text-xs font-bold shadow-xs self-start"
        >
          <PlayCircle className="w-4 h-4" />
          Start Guided Demo
        </button>
      </div>

      {/* Guided Steps List */}
      <section className="rounded-2xl bg-white border border-zinc-200/80 p-5 space-y-4 shadow-xs">
        <h2 className="text-sm font-bold text-[#202124]">
          End-to-End Student Journey (Click any step to jump)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {GUIDED_STEPS.map((st, idx) => (
            <button
              key={st.title}
              onClick={() => handleLaunchGuided(idx)}
              className="p-3.5 rounded-xl border border-zinc-200 hover:border-[#FC8019] text-left flex items-start gap-3 transition-colors"
            >
              <CheckCircle2 className="w-4 h-4 text-[#FC8019] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-[#202124]">{st.title}</div>
                <div className="text-[11px] text-zinc-500 mt-0.5">{st.description}</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Product Architecture & Capability Matrix */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white border border-zinc-200/80 p-5 space-y-4 shadow-xs">
          <h2 className="text-sm font-bold text-[#202124] flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#FC8019]" />
            Product Architecture
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            {[
              'Frontend (Next.js)',
              'CampusLink Store',
              'AI Rule Engine',
              'FoodProvider Interface',
              'Swiggy MCP / Mock Dataset',
              'Ranked Results',
            ].map((node, i, arr) => (
              <React.Fragment key={node}>
                <span className="px-3 py-1.5 rounded-lg bg-[#F5F5F5] border border-zinc-200 text-[#202124]">
                  {node}
                </span>
                {i < arr.length - 1 && <span className="text-[#FC8019] font-bold">→</span>}
              </React.Fragment>
            ))}
          </div>
          <p className="text-xs text-zinc-600 leading-relaxed">
            The UI communicates exclusively through the{' '}
            <code className="px-1.5 py-0.5 rounded bg-zinc-100 font-mono text-[11px]">
              FoodProvider
            </code>{' '}
            interface. <code className="font-mono text-[11px]">MockFoodProvider</code> is the
            default, while{' '}
            <code className="font-mono text-[11px]">LiveSwiggyFoodProvider</code> models
            Streamable HTTP + OAuth 2.1 PKCE (<code className="font-mono text-[11px]">https://mcp.swiggy.com/food</code>).
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-zinc-200/80 p-5 space-y-3 shadow-xs">
          <h2 className="text-sm font-bold text-[#202124] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#FC8019]" />
            Existing Swiggy Capability vs. Proposed CampusLink
          </h2>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-200 text-zinc-500">
                <th className="py-2 pr-3 font-semibold">Capability</th>
                <th className="py-2 pl-3 font-semibold">Classification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              <tr>
                <td className="py-2 pr-3">Restaurant discovery, menu search &amp; coupons</td>
                <td className="py-2 pl-3 font-semibold text-emerald-700">
                  Existing Swiggy MCP Capability (Simulated in Demo)
                </td>
              </tr>
              <tr>
                <td className="py-2 pr-3">Campus destination &amp; hostel zone intelligence</td>
                <td className="py-2 pl-3 font-semibold text-[#FC8019]">
                  Proposed CampusLink Feature
                </td>
              </tr>
              <tr>
                <td className="py-2 pr-3">AI budget meal assistant (R = 0.35V+0.30P+0.20E+0.15D)</td>
                <td className="py-2 pl-3 font-semibold text-[#FC8019]">
                  Proposed CampusLink Feature
                </td>
              </tr>
              <tr>
                <td className="py-2 pr-3">Approved campus collection points &amp; time windows</td>
                <td className="py-2 pl-3 font-semibold text-[#FC8019]">
                  Proposed CampusLink Feature (Requires Approval)
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Developer MCP Activity Panel */}
      <section className="rounded-2xl bg-white border border-zinc-200/80 p-5 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-[#202124] flex items-center gap-2">
              <Server className="w-4 h-4 text-[#FC8019]" />
              Developer MCP Activity Panel
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              {mcpMode === 'mock'
                ? 'DEMO MCP — simulated tool responses (SWIGGY_MCP_MODE=mock)'
                : 'LIVE MCP — OAuth 2.1 PKCE unconfigured (honest error mode)'}
            </p>
          </div>

          <div className="flex items-center gap-2 bg-[#F5F5F5] p-1 rounded-xl self-start">
            <button
              onClick={() => handleToggleMode('mock')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                mcpMode === 'mock' ? 'bg-white text-[#202124] shadow-xs' : 'text-zinc-500'
              }`}
            >
              Mock Mode (Default)
            </button>
            <button
              onClick={() => handleToggleMode('live')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                mcpMode === 'live' ? 'bg-amber-100 text-amber-900 shadow-xs' : 'text-zinc-500'
              }`}
            >
              Test Live MCP Mode
            </button>
          </div>
        </div>

        {mcpLogs.length === 0 ? (
          <div className="p-6 rounded-xl bg-[#F5F5F5] text-center text-xs text-zinc-500 flex items-center justify-center gap-2">
            <Cpu className="w-4 h-4" />
            Navigate to Discover Food, Restaurant Details, or AI Assistant to record tool calls.
          </div>
        ) : (
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {mcpLogs.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-xl bg-[#F5F5F5] border border-zinc-200/70 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Activity className="w-3.5 h-3.5 text-[#FC8019]" />
                    <span className="font-mono font-bold text-[#202124]">{log.toolName}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        log.mode === 'SIMULATED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {log.mode}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                        log.status === 'success'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {log.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-zinc-600 truncate">
                    Req: <span className="font-mono">{log.requestSummary}</span>
                  </div>
                  <div className="text-[11px] text-zinc-700">{log.responseSummary}</div>
                </div>
                <div className="text-[10px] text-zinc-400 font-mono shrink-0">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
