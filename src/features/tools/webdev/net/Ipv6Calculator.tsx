"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Field, Notice, Select, TextInput } from "@/features/tools/core/ui";
import { CopyButton, Panel, ResultHero } from "@/features/tools/kit/ui";
import { KeyValueList } from "./KeyValueList";
import { errorText, UiError } from "../ui-error";
import { compressIpv6, embeddedIpv4, expandIpv6, groupDigits, ipv6Network, ipv6Reverse, ipv6Subnets, ipv6Type, parseIpv6 } from "./ipv6";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const PAGE = 16;
const PREFIX_OPTIONS = Array.from({ length: 129 }, (_, p) => ({ value: String(p), label: `/${p}` }));
const SAMPLES = ["2001:0db8:85a3:0000:0000:8a2e:0370:7334/64", "fe80::1%eth0", "::ffff:192.0.2.128", "fd00:abcd::/48", "2001:db8::/32"];

/** IPv6 compress/expand, prefix details, subnetting and address type. */
export default function Ipv6Calculator() {
  const t = useT();
  const [text, setText] = useState("2001:db8:abcd:12::1/48");
  const [fallbackPrefix, setFallbackPrefix] = useState(64);
  const [subPrefix, setSubPrefix] = useState<string | null>(null);
  const [page, setPage] = useState(0);

  const parsed = useMemo(() => {
    const s = text.trim();
    const slash = s.lastIndexOf("/");
    const addr = slash >= 0 ? s.slice(0, slash) : s;
    try {
      let prefix = fallbackPrefix;
      if (slash >= 0) {
        const p = s.slice(slash + 1).trim();
        if (!/^\d{1,3}$/.test(p) || Number(p) > 128) throw new UiError(msg("\"/{p}\" is not a valid prefix: use /0 to /128."), { p });
        prefix = Number(p);
      }
      const ip = parseIpv6(addr);
      return { ip, prefix, hasSuffix: slash >= 0, net: ipv6Network(ip.value, prefix), error: null as string | null };
    } catch (e) {
      return { ip: null, prefix: fallbackPrefix, hasSuffix: slash >= 0, net: null, error: errorText(t, e) };
    }
  }, [text, fallbackPrefix, t]);

  const prefix = parsed.prefix;
  const effectiveSub = Math.max(prefix, Math.min(128, Number(subPrefix ?? Math.min(128, prefix <= 48 ? 64 : prefix + 8))));

  const changePrefix = (p: number) => {
    if (parsed.hasSuffix) setText(`${text.trim().slice(0, text.trim().lastIndexOf("/"))}/${p}`);
    else setFallbackPrefix(p);
    setPage(0);
  };

  const subnets = useMemo(() => {
    if (!parsed.net) return null;
    try {
      return ipv6Subnets(parsed.net.network, prefix, effectiveSub, BigInt(page) * BigInt(PAGE), PAGE);
    } catch {
      return null;
    }
  }, [parsed.net, prefix, effectiveSub, page]);

  const ip = parsed.ip;
  const net = parsed.net;
  const v4 = ip ? embeddedIpv4(ip.value) : undefined;
  const pages = subnets ? (subnets.total + BigInt(PAGE - 1)) / BigInt(PAGE) : BigInt(0);

  const items =
    ip && net
      ? [
          { label: msg("Compressed (RFC 5952)"), value: compressIpv6(ip.value, ip.hadIpv4) },
          { label: msg("Expanded"), value: expandIpv6(ip.value) },
          { label: msg("Network"), value: `${compressIpv6(net.network)}/${prefix}` },
          { label: msg("First address"), value: compressIpv6(net.network) },
          { label: msg("Last address"), value: compressIpv6(net.last) },
          { label: msg("Network (expanded)"), value: expandIpv6(net.network) },
          { label: msg("Addresses in prefix"), value: groupDigits(net.count), hint: `2^${128 - prefix}` },
          { label: msg("/64 subnets"), value: prefix <= 64 ? groupDigits(net.slash64s) : t("None (longer than /64)"), hint: prefix <= 64 ? `2^${64 - prefix}` : undefined, copy: prefix <= 64 },
          { label: msg("Address type"), value: t(ipv6Type(ip.value)), copy: false },
          ...(v4 ? [{ label: msg("Embedded IPv4"), value: v4 }] : []),
          { label: msg("Reverse DNS (ip6.arpa)"), value: ipv6Reverse(ip.value) },
          ...(ip.zone ? [{ label: msg("Zone id"), value: ip.zone, hint: msg("Local to this host's interface; not sent on the wire.") }] : []),
        ]
      : [];

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <div className="kp-scroll min-w-0 space-y-3 lg:max-h-[calc(100dvh-230px)] lg:overflow-auto lg:pr-1">
        <Panel title={msg("Address")}>
          <div className="space-y-3">
            <Field label={msg("IPv6 address (optional /prefix)")} htmlFor="v6-ip" hint={msg("Compressed or full form, with an embedded IPv4 tail or %zone if you have one.")}>
              <TextInput
                id="v6-ip"
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  setPage(0);
                }}
                spellCheck={false}
                className="font-mono"
                placeholder="2001:db8::1/64"
              />
            </Field>
            <Field label={msg("Prefix length")} htmlFor="v6-prefix">
              <Select id="v6-prefix" value={String(prefix)} onChange={(v) => changePrefix(Number(v))} options={PREFIX_OPTIONS} />
            </Field>
            <div className="flex flex-wrap gap-1.5">
              {SAMPLES.map((s) => (
                <button key={s} type="button" onClick={() => { setText(s); setPage(0); }} className="rounded-full border-2 border-ink bg-white px-2.5 py-0.5 font-mono text-[11px] font-bold text-ink hover:bg-butter-soft">
                  {s}
                </button>
              ))}
            </div>
            {parsed.error && <Notice tone="error">{parsed.error}</Notice>}
          </div>
        </Panel>

        {net && subnets && (
          <Panel
            title={msg("Subnets")}
            bodyClassName="p-0"
            actions={<CopyButton text={subnets.subnets.map((s) => `${compressIpv6(s.network)}/${effectiveSub}`).join("\n")} label={msg("Copy page")} />}
          >
            <div className="flex flex-wrap items-end gap-3 border-b-2 border-ink/10 p-3">
              <Field label={msg("Split into")} htmlFor="v6-sub">
                <Select
                  id="v6-sub"
                  value={String(effectiveSub)}
                  onChange={(v) => {
                    setSubPrefix(v);
                    setPage(0);
                  }}
                  options={PREFIX_OPTIONS.filter((o) => Number(o.value) >= prefix)}
                />
              </Field>
              <p className="pb-2 text-xs font-semibold text-ink-soft">{t("{count} subnets of /{prefix}", { count: groupDigits(subnets.total), prefix: effectiveSub })}</p>
            </div>
            <ol className="kp-scroll max-h-[min(22vh,220px)] divide-y divide-ink/10 overflow-auto">
              {subnets.subnets.map((s) => (
                <li key={s.index.toString()} className="group flex items-center gap-2 px-3 py-1.5 font-mono text-[12.5px] text-ink">
                  <span className="w-16 shrink-0 text-[11px] text-ink-muted">#{groupDigits(s.index + BigInt(1))}</span>
                  <span className="min-w-0 flex-1 break-all">
                    {compressIpv6(s.network)}/{effectiveSub}
                  </span>
                  <CopyButton text={`${compressIpv6(s.network)}/${effectiveSub}`} size="icon" label={msg("Copy subnet")} className="opacity-60 group-hover:opacity-100" />
                </li>
              ))}
            </ol>
            <div className="flex items-center justify-between border-t-2 border-ink/10 px-3 py-1.5 text-xs font-bold text-ink">
              <button type="button" disabled={page === 0} onClick={() => setPage((p) => p - 1)} className="inline-flex items-center gap-1 rounded-md px-2 py-1 hover:bg-butter-soft disabled:opacity-30" aria-label={t("Previous page")}>
                <ChevronLeft size={14} /> {t("Prev")}
              </button>
              <span className="font-mono text-[11px] text-ink-muted">
                {t("Page {page} of {total}", { page: groupDigits(BigInt(page + 1)), total: groupDigits(pages) })}
              </span>
              <button type="button" disabled={BigInt(page + 1) >= pages} onClick={() => setPage((p) => p + 1)} className="inline-flex items-center gap-1 rounded-md px-2 py-1 hover:bg-butter-soft disabled:opacity-30" aria-label={t("Next page")}>
                {t("Next")} <ChevronRight size={14} />
              </button>
            </div>
          </Panel>
        )}
      </div>

      <div className="kp-scroll min-w-0 space-y-3 lg:max-h-[calc(100dvh-230px)] lg:overflow-auto lg:pr-1">
        {ip && net && (
          <>
            <ResultHero label={t("Network")} value={<span className="break-all text-[clamp(1.2rem,3vw,2rem)]">{compressIpv6(net.network)}/{prefix}</span>} sub={t(ipv6Type(ip.value))} tone="bg-lilac-soft" />
            <KeyValueList title={msg("Details")} items={items} />
          </>
        )}
      </div>
    </div>
  );
}
