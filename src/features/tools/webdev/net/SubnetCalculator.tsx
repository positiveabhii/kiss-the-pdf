"use client";

import { useMemo, useState } from "react";
import { Field, Notice, Select, TextArea, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, DataTable, Panel, ResultHero } from "@/features/tools/kit/ui";
import { KeyValueList } from "./KeyValueList";
import { num } from "@/features/tools/kit/format";
import { rich } from "@/i18n/rich";
import type { Translate } from "@/i18n/format";
import { errorText, UiError } from "../ui-error";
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
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type Mode = "details" | "split" | "range";
type SplitBy = "count" | "prefix" | "hosts";

const PREFIX_OPTIONS = Array.from({ length: 33 }, (_, p) => ({ value: String(p), label: `/${p}  (${formatIpv4(prefixToMask(p))})` }));
const ROW_LIMIT = 4096;

const errorOf = (t: Translate, fn: () => unknown): string | null => {
  try {
    fn();
    return null;
  } catch (e) {
    return errorText(t, e);
  }
};

/** IPv4 subnet calculator with three modes: details, split (equal/VLSM) and range → CIDR. */
export default function SubnetCalculator({ mode: initialMode = "details" }: { mode?: string }) {
  const [mode, setMode] = useState<Mode>((["details", "split", "range"].includes(initialMode) ? initialMode : "details") as Mode);
  return (
    <div className="w-full space-y-3 text-left">
      <div className="flex flex-wrap items-end gap-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
        <SegmentedControl
          label={msg("Mode")}
          size="sm"
          value={mode}
          onChange={setMode}
          options={[
            { value: "details", label: msg("Subnet details") },
            { value: "split", label: msg("Split a network") },
            { value: "range", label: msg("IP range to CIDR") },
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
  const t = useT();
  const [text, setText] = useState("192.168.10.37/26");
  const [fallbackPrefix, setFallbackPrefix] = useState(24);

  const parsed = useMemo(() => {
    try {
      const hasSuffix = /[\s/]/.test(text.trim());
      const { ip, prefix } = parseCidr(text, fallbackPrefix);
      return { info: subnetInfo(ip, prefix), hasSuffix, error: null as string | null };
    } catch (e) {
      return { info: null, hasSuffix: false, error: errorText(t, e) };
    }
  }, [text, fallbackPrefix, t]);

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
        { label: msg("Network address"), value: formatIpv4(info.network) },
        { label: msg("Broadcast address"), value: info.prefix >= 31 ? t("None") : formatIpv4(info.broadcast), copy: info.prefix < 31 },
        { label: msg("First usable host"), value: formatIpv4(info.firstHost) },
        { label: msg("Last usable host"), value: formatIpv4(info.lastHost) },
        { label: msg("Usable hosts"), value: num(info.usable, 0) },
        { label: msg("Total addresses"), value: num(info.total, 0) },
        { label: msg("Subnet mask"), value: formatIpv4(info.mask) },
        { label: msg("Wildcard mask"), value: formatIpv4(info.wildcard) },
        { label: msg("Host range"), value: `${formatIpv4(info.firstHost)} – ${formatIpv4(info.lastHost)}` },
        { label: msg("IP class"), value: t(ipClass(info.ip)), copy: false },
        { label: msg("Integer"), value: String(info.ip) },
        { label: msg("Hex"), value: toHex(info.ip) },
      ]
    : [];

  const table = prefixTable();

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:grid-rows-[auto_1fr]">
      <div className="min-w-0 space-y-3 lg:col-start-1 lg:row-start-1">
        <Panel title={msg("Network")}>
          <div className="space-y-3">
            <Field label={msg("IP address (with /prefix or mask)")} htmlFor="subnet-ip" hint={msg("e.g. 10.0.0.5/22, 10.0.0.5 255.255.252.0 or just 10.0.0.5")}>
              <TextInput id="subnet-ip" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} className="font-mono" placeholder="192.168.1.10/24" />
            </Field>
            <Field label={msg("Prefix length / subnet mask")} htmlFor="subnet-prefix">
              <Select id="subnet-prefix" value={String(prefix)} onChange={(v) => changePrefix(Number(v))} options={PREFIX_OPTIONS} />
            </Field>
            {parsed.error && <Notice tone="error">{parsed.error}</Notice>}
          </div>
        </Panel>
      </div>
      <div className="order-last min-w-0 lg:order-none lg:col-start-1 lg:row-start-2">
        <DataTable
          caption={msg("All IPv4 prefixes")}
          columns={[msg("Prefix"), msg("Mask"), msg("Wildcard"), msg("Addresses"), msg("Usable")]}
          rows={table.map((r) => [`/${r.prefix}`, r.mask, r.wildcard, num(r.total, 0), num(r.usable, 0)])}
          csvName="ipv4-prefixes.csv"
          maxHeight="min(30vh, 260px)"
        />
      </div>

      <div className="kp-scroll min-w-0 space-y-3 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:max-h-[calc(100dvh-230px)] lg:overflow-auto lg:pr-1">
        {info && type && (
          <>
            <ResultHero
              label={t("Network")}
              value={`${formatIpv4(info.network)}/${info.prefix}`}
              sub={`${info.usable === 1 ? t("{count} usable host", { count: num(info.usable, 0) }) : t("{count} usable hosts", { count: num(info.usable, 0) })} · ${t(type.label)}`}
              tone={type.scope === "public" ? "bg-sky-soft" : type.scope === "private" ? "bg-mint-soft" : "bg-butter"}
            />
            {info.special && <Notice>{t(info.special)}</Notice>}
            <KeyValueList title={msg("Details")} items={items} />
            <Panel title={msg("Binary")} bodyClassName="p-0" actions={<CopyButton text={`${toBinary(info.ip)}\n${toBinary(info.mask)}`} />}>
              <div className="kp-scroll overflow-x-auto p-3">
                <table className="font-mono text-[12.5px] text-ink">
                  <tbody>
                    {[
                      [msg("Address"), info.ip],
                      [msg("Mask"), info.mask],
                      [msg("Network"), info.network],
                      [msg("Broadcast"), info.broadcast],
                    ].map(([label, n]) => (
                      <tr key={label as string}>
                        <th scope="row" className="pr-4 text-left font-display text-[11px] font-bold uppercase tracking-wide text-ink-muted">
                          {t(label as string)}
                        </th>
                        <td className="whitespace-nowrap py-0.5">
                          <BinaryBits value={n as number} prefix={info.prefix} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-2 text-[11px] text-ink-muted">
                  {rich(t("<net>Network bits</net> (first {prefix}) and <host>host bits</host> (last {rest}).", { prefix: info.prefix, rest: 32 - info.prefix }), {
                    net: (c) => <span className="rounded bg-violet-soft px-1 font-mono">{c}</span>,
                    host: (c) => <span className="font-mono">{c}</span>,
                  })}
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
  const t = useT();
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
          columns: ["#", msg("Subnet"), msg("First host"), msg("Last host"), msg("Broadcast"), msg("Usable hosts")],
          rows: rowsOf(r.subnets),
          summary: [
            t("{count} subnets of /{prefix} ({hosts} usable hosts each).", { count: num(r.count, 0), prefix: prefix + r.bits, hosts: num(r.subnets[0].usable, 0) }),
            r.count !== Number(count) ? t("{asked} is not a power of two, so it was rounded up to {count}.", { asked: count, count: r.count }) : "",
          ].filter(Boolean).join(" "),
          truncated: r.count > ROW_LIMIT,
          list: r.subnets.map((s) => `${formatIpv4(s.network)}/${s.prefix}`),
        };
      }
      if (by === "prefix") {
        const p = Number(newPrefix);
        const r = splitByPrefix(ip, prefix, p);
        return {
          parent,
          columns: ["#", msg("Subnet"), msg("First host"), msg("Last host"), msg("Broadcast"), msg("Usable hosts")],
          rows: rowsOf(r.subnets),
          summary: t("{count} subnets of /{prefix} ({hosts} usable hosts each).", { count: num(r.count, 0), prefix: p, hosts: num(r.subnets[0].usable, 0) }),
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
          if (!m) throw new UiError(msg("Line {line} (\"{text}\") should be \"name, hosts\", e.g. \"Office, 50\"."), { line: i + 1, text: l });
          return { name: m[1].trim() || t("Subnet {number}", { number: i + 1 }), hosts: Number(m[2]) };
        });
      if (!needs.length) throw new Error(msg("Add at least one line like \"Office, 50\"."));
      const rows = vlsm(ip, prefix, needs);
      const used = rows.reduce((a, r) => a + r.subnet.total, 0);
      return {
        parent,
        columns: [msg("Name"), msg("Hosts needed"), msg("Subnet"), msg("First host"), msg("Last host"), msg("Broadcast"), msg("Usable"), msg("Spare")],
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
        summary: t("Allocated largest first. {used} of {total} addresses used ({percent}%), {left} left.", { used: num(used, 0), total: num(parent.total, 0), percent: Math.round((used / parent.total) * 100), left: num(parent.total - used, 0) }),
        truncated: false,
        list: rows.map((r) => `${r.name}: ${formatIpv4(r.subnet.network)}/${r.subnet.prefix}`),
      };
    } catch (e) {
      return { error: errorText(t, e) };
    }
  }, [cidr, by, count, newPrefix, hosts, t]);

  const parentPrefix = "parent" in result && result.parent ? result.parent.prefix : 0;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
      <Panel title={msg("Split")}>
        <div className="space-y-3">
          <Field label={msg("Network to split (CIDR)")} htmlFor="split-cidr">
            <TextInput id="split-cidr" value={cidr} onChange={(e) => setCidr(e.target.value)} spellCheck={false} className="font-mono" placeholder="10.0.0.0/16" />
          </Field>
          <SegmentedControl
            label={msg("Split by")}
            size="sm"
            value={by}
            onChange={setBy}
            options={[
              { value: "count", label: msg("Number of subnets") },
              { value: "prefix", label: msg("New prefix") },
              { value: "hosts", label: msg("Hosts (VLSM)") },
            ]}
          />
          {by === "count" && (
            <Field label={msg("How many subnets")} htmlFor="split-count" hint={msg("Rounded up to the next power of two.")}>
              <TextInput id="split-count" inputMode="numeric" value={count} onChange={(e) => setCount(e.target.value)} className="max-w-[140px] font-mono" />
            </Field>
          )}
          {by === "prefix" && (
            <Field label={msg("New prefix length")} htmlFor="split-prefix">
              <Select id="split-prefix" value={newPrefix} onChange={setNewPrefix} options={PREFIX_OPTIONS.filter((o) => Number(o.value) >= parentPrefix)} />
            </Field>
          )}
          {by === "hosts" && (
            <Field label={msg("Subnets needed (name, hosts per line)")} htmlFor="split-hosts" hint={msg("Each subnet gets the smallest block that fits; the largest are placed first.")}>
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
              {result.truncated && ` ${t("Showing the first {count}.", { count: num(ROW_LIMIT, 0) })}`}
            </Notice>
            <DataTable caption={t("{count} subnets", { count: result.rows.length })} columns={result.columns} rows={result.rows} csvName="subnets.csv" maxHeight="min(52vh, 480px)" />
            <div className="flex justify-end">
              <CopyButton text={result.list.join("\n")} label={msg("Copy CIDR list")} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function RangeMode() {
  const t = useT();
  const [start, setStart] = useState("192.168.1.10");
  const [end, setEnd] = useState("192.168.1.20");

  const result = useMemo(() => {
    const se = errorOf(t, () => parseIpv4(start));
    const ee = errorOf(t, () => parseIpv4(end));
    if (se) return { error: t("Start: {error}", { error: se }) };
    if (ee) return { error: t("End: {error}", { error: ee }) };
    try {
      const a = parseIpv4(start);
      const b = parseIpv4(end);
      const blocks = rangeToCidrs(a, b);
      return { blocks, size: b - a + 1 };
    } catch (e) {
      return { error: errorText(t, e) };
    }
  }, [start, end, t]);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
      <Panel title={msg("Range")}>
        <div className="space-y-3">
          <Field label={msg("Start IP")} htmlFor="range-start">
            <TextInput id="range-start" value={start} onChange={(e) => setStart(e.target.value)} spellCheck={false} className="font-mono" />
          </Field>
          <Field label={msg("End IP")} htmlFor="range-end">
            <TextInput id="range-end" value={end} onChange={(e) => setEnd(e.target.value)} spellCheck={false} className="font-mono" />
          </Field>
          <p className="text-xs text-ink-muted">{t("Both addresses are included. The result is the shortest list of CIDR blocks that covers exactly this range, nothing more.")}</p>
        </div>
      </Panel>
      <div className="min-w-0 space-y-3">
        {"error" in result ? (
          <Notice tone="error">{result.error}</Notice>
        ) : (
          <>
            <ResultHero
              label={result.blocks.length === 1 ? t("1 CIDR block") : t("{count} CIDR blocks", { count: result.blocks.length })}
              value={result.blocks.length === 1 ? `${formatIpv4(result.blocks[0].network)}/${result.blocks[0].prefix}` : t("{count} addresses", { count: num(result.size, 0) })}
              sub={`${start.trim()} – ${end.trim()}`}
            />
            <DataTable
              caption={msg("Blocks")}
              columns={["CIDR", msg("First"), msg("Last"), msg("Addresses")]}
              rows={result.blocks.map((b) => {
                const s = subnetInfo(b.network, b.prefix);
                return [`${formatIpv4(b.network)}/${b.prefix}`, formatIpv4(s.network), formatIpv4(s.broadcast), num(s.total, 0)];
              })}
              csvName="ip-range-cidrs.csv"
              maxHeight="min(45vh, 420px)"
            />
            <div className="flex justify-end">
              <CopyButton text={result.blocks.map((b) => `${formatIpv4(b.network)}/${b.prefix}`).join("\n")} label={msg("Copy CIDR list")} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
