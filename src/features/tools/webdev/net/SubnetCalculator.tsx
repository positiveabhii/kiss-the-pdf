"use client";

import { useMemo, useState } from "react";
import { Field, Notice, Select, TextArea, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, DataTable, Panel, ResultHero } from "@/features/tools/kit/ui";
import { KeyValueList } from "./KeyValueList";
import { num } from "@/features/tools/kit/format";
import {
  formatIpv4,
  ipClass,
  ipType,
  parseCidr,
  parseIpv4,
  prefixTable,
  prefixToMask,
  rangeToCidrs,
  splitByPrefix,
  splitIntoCount,
  subnetInfo,
  toBinary,
  toHex,
  vlsm,
  type SubnetInfo,
} from "./ipv4";

type Mode = "details" | "split" | "range";
type SplitBy = "count" | "prefix" | "hosts";

const PREFIX_OPTIONS = Array.from({ length: 33 }, (_, p) => ({ value: String(p), label: `/${p}  (${formatIpv4(prefixToMask(p))})` }));
const ROW_LIMIT = 4096;

const errorOf = (fn: () => unknown): string | null => {
  try {
    fn();
    return null;
  } catch (e) {
    return e instanceof Error ? e.message : String(e);
  }
};

/** IPv4 subnet calculator with three modes: details, split (equal/VLSM) and range → CIDR. */
export default function SubnetCalculator({ mode: initialMode = "details" }: { mode?: string }) {
  const [mode, setMode] = useState<Mode>((["details", "split", "range"].includes(initialMode) ? initialMode : "details") as Mode);
  return (
    <div className="w-full space-y-3 text-left">
      <div className="flex flex-wrap items-end gap-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
        <SegmentedControl
          label="Mode"
          size="sm"
          value={mode}
          onChange={setMode}
          options={[
            { value: "details", label: "Subnet details" },
            { value: "split", label: "Split a network" },
            { value: "range", label: "IP range to CIDR" },
          ]}
        />
      </div>
      {mode === "details" && <Details />}
      {mode === "split" && <Split />}
      {mode === "range" && <RangeMode />}
    </div>
  );
}

function rowsOf(subnets: SubnetInfo[]) {
  return subnets.map((s, i) => [
    i + 1,
    `${formatIpv4(s.network)}/${s.prefix}`,
    formatIpv4(s.firstHost),
    formatIpv4(s.lastHost),
    s.prefix >= 31 ? "—" : formatIpv4(s.broadcast),
    num(s.usable, 0),
  ]);
}

function Details() {
  const [text, setText] = useState("192.168.10.37/26");
  const [fallbackPrefix, setFallbackPrefix] = useState(24);

  const parsed = useMemo(() => {
    try {
      const hasSuffix = /[\s/]/.test(text.trim());
      const { ip, prefix } = parseCidr(text, fallbackPrefix);
      return { info: subnetInfo(ip, prefix), hasSuffix, error: null as string | null };
    } catch (e) {
      return { info: null, hasSuffix: false, error: e instanceof Error ? e.message : String(e) };
    }
  }, [text, fallbackPrefix]);

  const info = parsed.info;
  const prefix = info?.prefix ?? fallbackPrefix;

  const changePrefix = (p: number) => {
    if (parsed.hasSuffix) {
      const ip = text.trim().split(/[\s/]+/)[0];
      setText(`${ip}/${p}`);
    } else setFallbackPrefix(p);
  };

  const type = info ? ipType(info.ip) : null;
  const items = info
    ? [
        { label: "Network address", value: formatIpv4(info.network) },
        { label: "Broadcast address", value: info.prefix >= 31 ? "None" : formatIpv4(info.broadcast), copy: info.prefix < 31 },
        { label: "First usable host", value: formatIpv4(info.firstHost) },
        { label: "Last usable host", value: formatIpv4(info.lastHost) },
        { label: "Usable hosts", value: num(info.usable, 0) },
        { label: "Total addresses", value: num(info.total, 0) },
        { label: "Subnet mask", value: formatIpv4(info.mask) },
        { label: "Wildcard mask", value: formatIpv4(info.wildcard) },
        { label: "Host range", value: `${formatIpv4(info.firstHost)} – ${formatIpv4(info.lastHost)}` },
        { label: "IP class", value: ipClass(info.ip), copy: false },
        { label: "Integer", value: String(info.ip) },
        { label: "Hex", value: toHex(info.ip) },
      ]
    : [];

  const table = prefixTable();

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:grid-rows-[auto_1fr]">
      <div className="min-w-0 space-y-3 lg:col-start-1 lg:row-start-1">
        <Panel title="Network">
          <div className="space-y-3">
            <Field label="IP address (with /prefix or mask)" htmlFor="subnet-ip" hint="e.g. 10.0.0.5/22, 10.0.0.5 255.255.252.0 or just 10.0.0.5">
              <TextInput id="subnet-ip" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} className="font-mono" placeholder="192.168.1.10/24" />
            </Field>
            <Field label="Prefix length / subnet mask" htmlFor="subnet-prefix">
              <Select id="subnet-prefix" value={String(prefix)} onChange={(v) => changePrefix(Number(v))} options={PREFIX_OPTIONS} />
            </Field>
            {parsed.error && <Notice tone="error">{parsed.error}</Notice>}
          </div>
        </Panel>
      </div>
      <div className="order-last min-w-0 lg:order-none lg:col-start-1 lg:row-start-2">
        <DataTable
          caption="All IPv4 prefixes"
          columns={["Prefix", "Mask", "Wildcard", "Addresses", "Usable"]}
          rows={table.map((r) => [`/${r.prefix}`, r.mask, r.wildcard, num(r.total, 0), num(r.usable, 0)])}
          csvName="ipv4-prefixes.csv"
          maxHeight="min(30vh, 260px)"
        />
      </div>

      <div className="kp-scroll min-w-0 space-y-3 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:max-h-[calc(100dvh-230px)] lg:overflow-auto lg:pr-1">
        {info && type && (
          <>
            <ResultHero
              label="Network"
              value={`${formatIpv4(info.network)}/${info.prefix}`}
              sub={`${num(info.usable, 0)} usable ${info.usable === 1 ? "host" : "hosts"} · ${type.label}`}
              tone={type.scope === "public" ? "bg-sky-soft" : type.scope === "private" ? "bg-mint-soft" : "bg-butter"}
            />
            {info.special && <Notice>{info.special}</Notice>}
            <KeyValueList title="Details" items={items} />
            <Panel title="Binary" bodyClassName="p-0" actions={<CopyButton text={`${toBinary(info.ip)}\n${toBinary(info.mask)}`} />}>
              <div className="kp-scroll overflow-x-auto p-3">
                <table className="font-mono text-[12.5px] text-ink">
                  <tbody>
                    {[
                      ["Address", info.ip],
                      ["Mask", info.mask],
                      ["Network", info.network],
                      ["Broadcast", info.broadcast],
                    ].map(([label, n]) => (
                      <tr key={label as string}>
                        <th scope="row" className="pr-4 text-left font-display text-[11px] font-bold uppercase tracking-wide text-ink-muted">
                          {label}
                        </th>
                        <td className="whitespace-nowrap py-0.5">
                          <BinaryBits value={n as number} prefix={info.prefix} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-2 text-[11px] text-ink-muted">
                  <span className="rounded bg-violet-soft px-1 font-mono">Network bits</span> (first {info.prefix}) and <span className="font-mono">host bits</span> (last {32 - info.prefix}).
                </p>
              </div>
            </Panel>
          </>
        )}
      </div>
    </div>
  );
}

function BinaryBits({ value, prefix }: { value: number; prefix: number }) {
  const bits = toBinary(value, false);
  const net = bits.slice(0, prefix);
  const host = bits.slice(prefix);
  const dot = (s: string, offset: number) => s.replace(/./g, (c, i) => ((offset + i) % 8 === 7 && offset + i < 31 ? c + "." : c));
  return (
    <>
      <span className="rounded bg-violet-soft">{dot(net, 0)}</span>
      <span>{dot(host, prefix)}</span>
    </>
  );
}

function Split() {
  const [cidr, setCidr] = useState("10.0.0.0/16");
  const [by, setBy] = useState<SplitBy>("count");
  const [count, setCount] = useState("4");
  const [newPrefix, setNewPrefix] = useState("24");
  const [hosts, setHosts] = useState("Servers, 100\nOffice, 50\nGuests, 25\nVPN link, 2");

  const result = useMemo(() => {
    try {
      const { ip, prefix } = parseCidr(cidr, 24);
      const parent = subnetInfo(ip, prefix);
      if (by === "count") {
        const r = splitIntoCount(ip, prefix, Number(count));
        return {
          parent,
          columns: ["#", "Subnet", "First host", "Last host", "Broadcast", "Usable hosts"],
          rows: rowsOf(r.subnets),
          summary: `${num(r.count, 0)} subnets of /${prefix + r.bits} (${num(r.subnets[0].usable, 0)} usable hosts each)${r.count !== Number(count) ? `. ${count} is not a power of two, so it was rounded up to ${r.count}` : ""}.`,
          truncated: r.count > ROW_LIMIT,
          list: r.subnets.map((s) => `${formatIpv4(s.network)}/${s.prefix}`),
        };
      }
      if (by === "prefix") {
        const p = Number(newPrefix);
        const r = splitByPrefix(ip, prefix, p);
        return {
          parent,
          columns: ["#", "Subnet", "First host", "Last host", "Broadcast", "Usable hosts"],
          rows: rowsOf(r.subnets),
          summary: `${num(r.count, 0)} subnets of /${p} (${num(r.subnets[0].usable, 0)} usable hosts each).`,
          truncated: r.count > ROW_LIMIT,
          list: r.subnets.map((s) => `${formatIpv4(s.network)}/${s.prefix}`),
        };
      }
      const needs = hosts
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
        .map((l, i) => {
          const m = l.match(/^(.*?)[,;\t ]+(\d+)$/) ?? l.match(/^()(\d+)$/);
          if (!m) throw new Error(`Line ${i + 1} ("${l}") should be "name, hosts", e.g. "Office, 50".`);
          return { name: m[1].trim() || `Subnet ${i + 1}`, hosts: Number(m[2]) };
        });
      if (!needs.length) throw new Error("Add at least one line like \"Office, 50\".");
      const rows = vlsm(ip, prefix, needs);
      const used = rows.reduce((a, r) => a + r.subnet.total, 0);
      return {
        parent,
        columns: ["Name", "Hosts needed", "Subnet", "First host", "Last host", "Broadcast", "Usable", "Spare"],
        rows: rows.map((r) => [
          r.name,
          num(r.hosts, 0),
          `${formatIpv4(r.subnet.network)}/${r.subnet.prefix}`,
          formatIpv4(r.subnet.firstHost),
          formatIpv4(r.subnet.lastHost),
          r.subnet.prefix >= 31 ? "—" : formatIpv4(r.subnet.broadcast),
          num(r.subnet.usable, 0),
          num(r.wasted, 0),
        ]),
        summary: `Allocated largest first. ${num(used, 0)} of ${num(parent.total, 0)} addresses used (${Math.round((used / parent.total) * 100)}%), ${num(parent.total - used, 0)} left.`,
        truncated: false,
        list: rows.map((r) => `${r.name}: ${formatIpv4(r.subnet.network)}/${r.subnet.prefix}`),
      };
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e) };
    }
  }, [cidr, by, count, newPrefix, hosts]);

  const parentPrefix = "parent" in result && result.parent ? result.parent.prefix : 0;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
      <Panel title="Split">
        <div className="space-y-3">
          <Field label="Network to split (CIDR)" htmlFor="split-cidr">
            <TextInput id="split-cidr" value={cidr} onChange={(e) => setCidr(e.target.value)} spellCheck={false} className="font-mono" placeholder="10.0.0.0/16" />
          </Field>
          <SegmentedControl
            label="Split by"
            size="sm"
            value={by}
            onChange={setBy}
            options={[
              { value: "count", label: "Number of subnets" },
              { value: "prefix", label: "New prefix" },
              { value: "hosts", label: "Hosts (VLSM)" },
            ]}
          />
          {by === "count" && (
            <Field label="How many subnets" htmlFor="split-count" hint="Rounded up to the next power of two.">
              <TextInput id="split-count" inputMode="numeric" value={count} onChange={(e) => setCount(e.target.value)} className="max-w-[140px] font-mono" />
            </Field>
          )}
          {by === "prefix" && (
            <Field label="New prefix length" htmlFor="split-prefix">
              <Select id="split-prefix" value={newPrefix} onChange={setNewPrefix} options={PREFIX_OPTIONS.filter((o) => Number(o.value) >= parentPrefix)} />
            </Field>
          )}
          {by === "hosts" && (
            <Field label="Subnets needed (name, hosts per line)" htmlFor="split-hosts" hint="Each subnet gets the smallest block that fits; the largest are placed first.">
              <TextArea id="split-hosts" value={hosts} onChange={(e) => setHosts(e.target.value)} spellCheck={false} rows={6} className="font-mono" />
            </Field>
          )}
        </div>
      </Panel>

      <div className="min-w-0 space-y-3">
        {"error" in result ? (
          <Notice tone="error">{result.error}</Notice>
        ) : (
          <>
            <Notice>
              {formatIpv4(result.parent.network)}/{result.parent.prefix}: {result.summary}
              {result.truncated && ` Showing the first ${num(ROW_LIMIT, 0)}.`}
            </Notice>
            <DataTable caption={`${result.rows.length} subnets`} columns={result.columns} rows={result.rows} csvName="subnets.csv" maxHeight="min(52vh, 480px)" />
            <div className="flex justify-end">
              <CopyButton text={result.list.join("\n")} label="Copy CIDR list" />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function RangeMode() {
  const [start, setStart] = useState("192.168.1.10");
  const [end, setEnd] = useState("192.168.1.20");

  const result = useMemo(() => {
    const se = errorOf(() => parseIpv4(start));
    const ee = errorOf(() => parseIpv4(end));
    if (se) return { error: `Start: ${se}` };
    if (ee) return { error: `End: ${ee}` };
    try {
      const a = parseIpv4(start);
      const b = parseIpv4(end);
      const blocks = rangeToCidrs(a, b);
      return { blocks, size: b - a + 1 };
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e) };
    }
  }, [start, end]);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
      <Panel title="Range">
        <div className="space-y-3">
          <Field label="Start IP" htmlFor="range-start">
            <TextInput id="range-start" value={start} onChange={(e) => setStart(e.target.value)} spellCheck={false} className="font-mono" />
          </Field>
          <Field label="End IP" htmlFor="range-end">
            <TextInput id="range-end" value={end} onChange={(e) => setEnd(e.target.value)} spellCheck={false} className="font-mono" />
          </Field>
          <p className="text-xs text-ink-muted">Both addresses are included. The result is the shortest list of CIDR blocks that covers exactly this range, nothing more.</p>
        </div>
      </Panel>
      <div className="min-w-0 space-y-3">
        {"error" in result ? (
          <Notice tone="error">{result.error}</Notice>
        ) : (
          <>
            <ResultHero
              label={`${result.blocks.length} CIDR ${result.blocks.length === 1 ? "block" : "blocks"}`}
              value={result.blocks.length === 1 ? `${formatIpv4(result.blocks[0].network)}/${result.blocks[0].prefix}` : `${num(result.size, 0)} addresses`}
              sub={`${start.trim()} – ${end.trim()}`}
            />
            <DataTable
              caption="Blocks"
              columns={["CIDR", "First", "Last", "Addresses"]}
              rows={result.blocks.map((b) => {
                const s = subnetInfo(b.network, b.prefix);
                return [`${formatIpv4(b.network)}/${b.prefix}`, formatIpv4(s.network), formatIpv4(s.broadcast), num(s.total, 0)];
              })}
              csvName="ip-range-cidrs.csv"
              maxHeight="min(45vh, 420px)"
            />
            <div className="flex justify-end">
              <CopyButton text={result.blocks.map((b) => `${formatIpv4(b.network)}/${b.prefix}`).join("\n")} label="Copy CIDR list" />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
