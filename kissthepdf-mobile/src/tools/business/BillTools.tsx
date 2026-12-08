import { useMemo, useState } from "react";
import { View } from "react-native";
import { Plus, Trophy, X } from "lucide-react-native";
import { UNITS } from "@web/features/tools/business/finance/formulas";
import { CURRENCIES, defaultCurrency, money, num } from "@/kit/format";
import { CopyButton, DataTable, ResultHero, StatGrid } from "@/kit/results";
import { useTheme } from "@/theme/theme";
import { Button, Card, Field, IconButton, Notice, NumberField, Row, Select, T, TextField, Toggle } from "@/ui/primitives";
import { compareUnitPrices, computeSplit, type PriceItem } from "./bill-core";

/*
 * Split Bill and Unit Price: mobile screens for
 * kissthepdf-web/src/features/tools/business/finance/{SplitBillCalculator,UnitPriceCalculator}.tsx.
 * Their maths is the website's formulas.ts (through bill-core.ts).
 */

const CURRENCY_OPTIONS = CURRENCIES.map((c) => ({ value: c, label: c }));
const str = (n: number) => (Number.isFinite(n) ? String(n) : "");
const nVal = (s: string) => (s.trim() === "" ? NaN : Number(s));

let nextPerson = 4;

export function SplitBillCalculator() {
  const [currency, setCurrency] = useState(defaultCurrency);
  const [subtotal, setSubtotal] = useState("3600");
  const [tax, setTax] = useState("5");
  const [tip, setTip] = useState("10");
  const [tipOnTax, setTipOnTax] = useState(false);
  const [people, setPeople] = useState([
    { id: 1, name: "Person 1", own: "" },
    { id: 2, name: "Person 2", own: "" },
    { id: 3, name: "Person 3", own: "" },
  ]);
  const update = (id: number, patch: Partial<{ name: string; own: string }>) => setPeople((p) => p.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const m = (n: number) => money(n, currency);
  const res = useMemo(() => computeSplit({ subtotal, tax, tip, tipOnTax, people }, (n) => money(n, currency)), [subtotal, tax, tip, tipOnTax, people, currency]);
  const summary = "error" in res ? "" : res.shares.map((s) => `${s.name}: ${m(s.total)}`).join("\n") + `\nTotal: ${m(res.total)}`;

  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Field label="Currency">
          <Select title="Currency" value={currency} onChange={setCurrency} options={CURRENCY_OPTIONS} />
        </Field>
        <Field label="Subtotal (before tax and tip)">
          <NumberField value={nVal(subtotal)} onChange={(v) => setSubtotal(str(v))} />
        </Field>
        <Row gap={12}>
          <View style={{ flex: 1 }}>
            <Field label="Tax / GST">
              <NumberField value={nVal(tax)} onChange={(v) => setTax(str(v))} suffix="%" />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Tip / service">
              <NumberField value={nVal(tip)} onChange={(v) => setTip(str(v))} suffix="%" />
            </Field>
          </View>
        </Row>
        <Toggle label="Calculate the tip on the amount after tax" checked={tipOnTax} onChange={setTipOnTax} />
      </Card>

      <Card>
        <T variant="label">People and their own items</T>
        <T variant="small">Shared food is split equally. Add an amount only for things one person had alone.</T>
        {people.map((p, i) => (
          <Row key={p.id} gap={8}>
            <View style={{ flex: 1.3 }}>
              <TextField accessibilityLabel={`Name of person ${i + 1}`} value={p.name} onChangeText={(t) => update(p.id, { name: t })} />
            </View>
            <View style={{ flex: 1 }}>
              <TextField
                accessibilityLabel={`Items only ${p.name || `person ${i + 1}`} had`}
                keyboardType="decimal-pad"
                placeholder="Own items"
                value={p.own}
                onChangeText={(t) => update(p.id, { own: t.replace(",", ".") })}
              />
            </View>
            <IconButton icon={X} label={`Remove ${p.name || `person ${i + 1}`}`} onPress={() => people.length > 1 && setPeople((x) => x.filter((y) => y.id !== p.id))} />
          </Row>
        ))}
        <Button small kind="secondary" icon={Plus} title="Add person" disabled={people.length >= 50} onPress={() => setPeople((x) => [...x, { id: nextPerson++, name: `Person ${x.length + 1}`, own: "" }])} />
      </Card>

      {"error" in res ? (
        <Notice tone="warning">{res.error}</Notice>
      ) : (
        <>
          <ResultHero
            label={res.equal ? "Each person pays" : "Grand total"}
            value={m(res.equal ? res.shares[0].total : res.total)}
            sub={res.equal ? `${people.length} ${people.length === 1 ? "person" : "people"}, grand total ${m(res.total)}` : "Each share is shown below"}
          />
          <StatGrid
            items={[
              { label: "Tax", value: m(res.shares.reduce((s, x) => s + x.tax, 0)) },
              { label: "Tip", value: m(res.shares.reduce((s, x) => s + x.tip, 0)) },
            ]}
          />
          <DataTable caption="Who pays what" columns={["Name", "Food", "Tax", "Tip", "Pays"]} rows={res.shares.map((s) => [s.name, m(s.base), m(s.tax), m(s.tip), m(s.total)])} csvName="split-bill.csv" />
          <CopyButton text={summary} label="Copy summary" />
        </>
      )}
    </View>
  );
}

const UNIT_OPTIONS = Object.entries(UNITS).map(([value, u]) => ({ value, label: u.label }));
let nextItem = 3;

export function UnitPriceCalculator() {
  const c = useTheme();
  const [currency, setCurrency] = useState(defaultCurrency);
  const [items, setItems] = useState<PriceItem[]>([
    { id: 1, name: "Small pack", price: "95", qty: "500", unit: "g" },
    { id: 2, name: "Family pack", price: "340", qty: "2", unit: "kg" },
  ]);
  const update = (id: number, patch: Partial<PriceItem>) => setItems((x) => x.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  const res = useMemo(() => compareUnitPrices(items), [items]);
  const m = (n: number) => money(n, currency);

  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Field label="Currency">
          <Select title="Currency" value={currency} onChange={setCurrency} options={CURRENCY_OPTIONS} />
        </Field>
      </Card>
      {items.map((it, i) => {
        const best = !("error" in res) && res.best.item.id === it.id && res.ranked.length > 1;
        return (
          <Card key={it.id} tint={best ? c.successSoft : undefined}>
            <Row>
              <View style={{ flex: 1 }}>
                <TextField accessibilityLabel={`Item ${i + 1} name`} value={it.name} onChangeText={(t) => update(it.id, { name: t })} />
              </View>
              {best ? (
                <Row gap={4}>
                  <Trophy size={16} color={c.ink} />
                  <T variant="bodyBold">Best value</T>
                </Row>
              ) : null}
              <IconButton icon={X} label={`Remove ${it.name || `item ${i + 1}`}`} onPress={() => items.length > 1 && setItems((x) => x.filter((y) => y.id !== it.id))} />
            </Row>
            <Row gap={8} style={{ alignItems: "flex-start" }}>
              <View style={{ flex: 1 }}>
                <Field label="Price">
                  <NumberField value={nVal(it.price)} onChange={(v) => update(it.id, { price: str(v) })} />
                </Field>
              </View>
              <View style={{ flex: 1 }}>
                <Field label="Quantity">
                  <NumberField value={nVal(it.qty)} onChange={(v) => update(it.id, { qty: str(v) })} />
                </Field>
              </View>
            </Row>
            <Field label="Unit">
              <Select title={`Unit for ${it.name || `item ${i + 1}`}`} value={it.unit} onChange={(u) => update(it.id, { unit: u })} options={UNIT_OPTIONS} />
            </Field>
          </Card>
        );
      })}
      <Button
        small
        kind="secondary"
        icon={Plus}
        title="Add item"
        disabled={items.length >= 12}
        onPress={() => setItems((x) => [...x, { id: nextItem++, name: `Item ${x.length + 1}`, price: "", qty: "", unit: x[x.length - 1]?.unit ?? "g" }])}
      />

      {"error" in res ? (
        <Notice tone="warning">{res.error}</Notice>
      ) : (
        <>
          <ResultHero label="Best value" value={res.best.item.name || `Item ${res.best.index + 1}`} sub={`${m(res.best.per * res.show.per)} ${res.show.label}`} />
          <Card>
            {res.ranked.map((v, rank) => (
              <Row key={v.item.id} style={{ justifyContent: "space-between" }}>
                <T variant="bodyBold">{rank + 1}</T>
                <View style={{ flex: 1 }}>
                  <T variant="bodyBold" numberOfLines={1}>
                    {v.item.name || `Item ${v.index + 1}`}
                  </T>
                  <T variant="small">
                    {m(v.per * res.show.per)} {res.show.label}
                    {v.dim === "mass" ? ` · ${m(v.per * 100)} per 100 g` : ""}
                  </T>
                </View>
                <T variant="small">{rank === 0 ? "Cheapest" : `+${num(v.morePct, 1)}%`}</T>
              </Row>
            ))}
          </Card>
          {res.ranked.length > 1 ? <T variant="small">Buying the best value instead of the most expensive per unit saves {num(res.savingPct, 1)}% for the same amount.</T> : null}
        </>
      )}
    </View>
  );
}
