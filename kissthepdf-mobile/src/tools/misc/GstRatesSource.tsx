import { Linking } from "react-native";
import { GST_SOURCES, gstRatesAsOf } from "@web/features/tools/business/commerce/gst-rates";
import { T } from "@/ui/primitives";

/** Mobile version of kissthepdf-web/src/features/tools/business/commerce/GstRatesSource.tsx: dated rates line with the official sources. */
const LINKS = [GST_SOURCES.rates, GST_SOURCES.bricks, GST_SOURCES.tobacco] as const;

export function GstRatesSource() {
  return (
    <T variant="small">
      {gstRatesAsOf()} Sources:{" "}
      {LINKS.map((s, i) => (
        <T key={s.url} variant="small" style={{ textDecorationLine: "underline" }} onPress={() => Linking.openURL(s.url)} accessibilityRole="link">
          {i > 0 ? "; " : ""}
          {s.label}
        </T>
      ))}
      .
    </T>
  );
}
