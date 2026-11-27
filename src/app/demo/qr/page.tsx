"use client";

import { useEffect, useMemo, useState } from "react";
import { useDemo } from "@/lib/demo/store";
import type { CheckInResult } from "@/lib/demo/types";
import { memberStatus, STATUS_LABEL, todayStr } from "@/lib/demo/utils";
import { Card, PageHeader, Pill, btnGhost, btnPrimary, inputCls } from "@/components/demo/ui";

const TTL = 30; // seconds

const makeToken = () => Array.from({ length: 4 }, () => Math.random().toString(36).slice(2, 6)).join("-").toUpperCase();

// Decorative pattern derived from the token. NOT a real, scannable QR code.
function patternFrom(token: string, n = 25) {
  let h = 2166136261;
  for (const ch of token) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const next = () => ((h = Math.imul(h ^ (h >>> 13), 1274126177)), ((h ^ (h >>> 16)) >>> 0) / 4294967296);
  const cells: boolean[][] = Array.from({ length: n }, () => Array.from({ length: n }, () => next() > 0.52));
  const finder = (r0: number, c0: number) => {
    for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
      const rr = r0 + r - 1, cc = c0 + c - 1;
      if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue;
      const inside = r >= 1 && r <= 7 && c >= 1 && c <= 7;
      const ring = inside && (r === 1 || r === 7 || c === 1 || c === 7);
      const core = r >= 3 && r <= 5 && c >= 3 && c <= 5;
      cells[rr][cc] = ring || core;
    }
  };
  finder(0, 0); finder(0, n - 7); finder(n - 7, 0);
  return cells;
}

type LogItem = { id: number; who: string; kind: string; res: CheckInResult; time: string };

export default function QrDemoPage() {
  const { data, checkIn } = useDemo();
  const [tok, setTok] = useState(() => ({ value: makeToken(), expires: Date.now() + TTL * 1000 }));
  const [prev, setPrev] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [memberId, setMemberId] = useState("");
  const [result, setResult] = useState<(CheckInResult & { kind: string }) | null>(null);
  const [log, setLog] = useState<LogItem[]>([]);
  const today = todayStr();

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (now >= tok.expires) {
      setPrev(tok.value);
      setTok({ value: makeToken(), expires: now + TTL * 1000 });
    }
  }, [now, tok]);

  const left = Math.max(0, Math.ceil((tok.expires - now) / 1000));
  const cells = useMemo(() => patternFrom(tok.value), [tok.value]);
  const selected = data.members.find((m) => m.id === (memberId || data.members[0]?.id));
  const sid = selected?.id ?? "";

  function scan(kind: "current" | "previous" | "invalid") {
    if (!selected) return;
    let res: CheckInResult;
    if (kind === "current") res = checkIn(sid, "qr");
    else if (kind === "previous") res = { ok: false, code: "expired_token", message: "This QR code has expired. Scan the current one at reception." };
    else res = { ok: false, code: "invalid_token", message: "Invalid QR code." };
    const label = kind === "current" ? "Current QR" : kind === "previous" ? "Expired QR" : "Unknown QR";
    setResult({ ...res, kind: label });
    setLog((l) => [{ id: Date.now() + Math.random(), who: selected.name, kind: label, res, time: new Date().toLocaleTimeString("en-IN") }, ...l].slice(0, 8));
  }

  return (
    <>
      <PageHeader title="QR check-in demo" subtitle="Simulates how reception and a member's phone work together" />
      <p className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
        Demo only. The pattern below is a visual stand-in, not a scannable QR code, and the &quot;phone&quot; is simulated on this page. In the real system the QR token is created and checked on the server.
      </p>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Reception screen">
          <div className="flex flex-col items-center">
            <div className="rounded-2xl bg-white p-4">
              <svg viewBox="0 0 25 25" className="h-64 w-64" shapeRendering="crispEdges" role="img" aria-label="Demo QR pattern">
                {cells.map((row, r) => row.map((on, c) => on ? <rect key={`${r}-${c}`} x={c} y={r} width="1.02" height="1.02" fill="#0a0a0b" /> : null))}
              </svg>
            </div>
            <p className="mt-4 font-mono text-sm tracking-wider text-bone-200">{tok.value}</p>
            <div className="mt-3 w-full max-w-xs">
              <div className="h-2 overflow-hidden rounded-full bg-ink-700">
                <div className="h-full rounded-full bg-ember-500 transition-all duration-500" style={{ width: `${(left / TTL) * 100}%` }} />
              </div>
              <p className="mt-2 text-center text-xs text-bone-400">New code in {left}s · rotates every {TTL} seconds</p>
            </div>
          </div>
        </Card>

        <Card title="Member's phone (simulated)">
          <label className="block">
            <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-bone-400">Logged in as</span>
            <select value={sid} onChange={(e) => { setMemberId(e.target.value); setResult(null); }} className={inputCls}>
              {data.members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </label>
          {selected && (
            <p className="mt-2 text-xs text-bone-400">Membership: {STATUS_LABEL[memberStatus(selected, today)]} · expires {selected.endDate}</p>
          )}
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            <button onClick={() => scan("current")} className={btnPrimary}>Scan current QR</button>
            <button onClick={() => scan("previous")} className={btnGhost}>Scan expired QR</button>
            <button onClick={() => scan("invalid")} className={btnGhost}>Scan unknown QR</button>
          </div>

          {result && (
            <div role="status" className={`mt-4 rounded-xl border p-4 ${result.ok ? "border-emerald-500/40 bg-emerald-500/10" : "border-red-500/40 bg-red-500/10"}`}>
              <p className={`font-display text-2xl uppercase tracking-wide ${result.ok ? "text-emerald-300" : "text-red-300"}`}>{result.ok ? "Check-in successful" : "Check-in rejected"}</p>
              <p className="mt-1 text-sm">{result.message}</p>
              <p className="mt-2 text-xs text-bone-400">Result code: {result.code} · {result.kind} · simulated</p>
            </div>
          )}

          <div className="mt-5">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-bone-400">Try these cases</p>
            <ul className="space-y-1 text-xs text-bone-400">
              <li>• Scan the current QR as an active member: attendance is recorded.</li>
              <li>• Scan again as the same member: blocked as a duplicate for the day.</li>
              <li>• Pick an expired member: blocked until the membership is renewed.</li>
              <li>• &quot;Expired QR&quot; and &quot;Unknown QR&quot;: rejected by token validation.</li>
            </ul>
          </div>
        </Card>
      </div>

      <div className="mt-6">
        <Card title="Scan log (this session)" action={log.length > 0 ? <button onClick={() => setLog([])} className={btnGhost}>Clear</button> : undefined}>
          {log.length === 0 ? <p className="text-sm text-bone-400">No simulated scans yet.</p> : (
            <ul className="divide-y divide-ink-700 text-sm">
              {log.map((l) => (
                <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <span>{l.who} <span className="text-bone-400">· {l.kind}</span></span>
                  <span className="flex items-center gap-3"><span className="text-xs text-bone-400">{l.time}</span><Pill tone={l.res.ok ? "good" : "bad"}>{l.res.ok ? "Success" : l.res.code}</Pill></span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
