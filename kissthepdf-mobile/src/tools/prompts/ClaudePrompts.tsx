import { router } from "expo-router";
import * as Linking from "expo-linking";
import { useMemo, useState } from "react";
import { View } from "react-native";
import { ExternalLink } from "lucide-react-native";
import { blankLabel, fillPrompt, isLongBlank, openInClaudeUrl, promptBlanks } from "@web/features/tools/prompts/prompt-core";
import { PROMPT_CATEGORIES, PROMPTS, type ClaudePrompt } from "@web/features/tools/prompts/prompt-library-data";
import { CopyButton } from "@/kit/results";
import { statusOf } from "@/registry/status";
import { Button, Card, Chip, Field, Notice, Row, T, TextField } from "@/ui/primitives";

/**
 * The Claude Prompt Library. Filling the blanks happens on the phone; "Open
 * in Claude" hands the finished text to the Claude app or claude.ai only when
 * the person taps it (nothing is sent before that).
 */

function PromptDetail({ p, onBack }: { p: ClaudePrompt; onBack: () => void }) {
  const blanks = useMemo(() => promptBlanks(p.prompt), [p]);
  const [values, setValues] = useState<Record<string, string>>({});
  const text = fillPrompt(p.prompt, values);
  const missing = blanks.filter((b) => !(values[b] ?? "").trim());
  const url = openInClaudeUrl(text);

  return (
    <View style={{ gap: 16 }}>
      <Button small kind="ghost" title="‹ All prompts" onPress={onBack} />
      <T variant="heading">{p.title}</T>
      <T variant="small">{p.summary}</T>
      {p.attach ? <Notice title="Attach in Claude">{p.attach}</Notice> : null}
      {blanks.length ? (
        <Card>
          {blanks.map((b) => (
            <Field key={b} label={blankLabel(b)}>
              <TextField value={values[b] ?? ""} onChangeText={(t) => setValues((v) => ({ ...v, [b]: t }))} multiline={isLongBlank(b)} style={isLongBlank(b) ? { minHeight: 120 } : undefined} />
            </Field>
          ))}
        </Card>
      ) : null}
      <Card>
        <T variant="bodyBold">Your prompt</T>
        <T selectable variant="small">
          {text}
        </T>
      </Card>
      {missing.length ? <T variant="small">Blanks still to fill: {missing.map(blankLabel).join(", ")}. You can also fill them in Claude.</T> : null}
      <Row>
        <CopyButton text={text} label="Copy prompt" small={false} />
        {url ? <Button icon={ExternalLink} title="Open in Claude" onPress={() => Linking.openURL(url)} /> : null}
      </Row>
      {!url ? <T variant="small">This prompt is too long to open by link. Copy it and paste it into Claude.</T> : null}
      {p.followUp ? (
        <Card>
          <T variant="bodyBold">Good next message</T>
          <T variant="small" selectable>
            {p.followUp}
          </T>
          <CopyButton text={p.followUp} />
        </Card>
      ) : null}
      {p.tool && statusOf(p.tool.id).kind === "ported" ? (
        <Button kind="secondary" title={p.tool.label} onPress={() => router.push({ pathname: "/tool/[id]", params: { id: p.tool!.id } })} />
      ) : null}
    </View>
  );
}

export function ClaudePrompts() {
  const [cat, setCat] = useState<string | null>(null);
  const [open, setOpen] = useState<ClaudePrompt | null>(null);
  if (open) return <PromptDetail p={open} onBack={() => setOpen(null)} />;
  const list = cat ? PROMPTS.filter((p) => p.category === cat) : PROMPTS;
  return (
    <View style={{ gap: 12 }}>
      <T variant="small">Detailed prompts for Claude. Fill in the blanks here, then copy or open in Claude.</T>
      <Row wrap>
        <Chip label="All" active={!cat} onPress={() => setCat(null)} />
        {PROMPT_CATEGORIES.map((c) => (
          <Chip key={c} label={c} active={cat === c} onPress={() => setCat(c)} />
        ))}
      </Row>
      {list.map((p) => (
        <Card key={p.id}>
          <T variant="small">{p.category}</T>
          <T variant="bodyBold">{p.title}</T>
          <T variant="small">{p.summary}</T>
          <Button small title="Use this prompt" onPress={() => setOpen(p)} />
        </Card>
      ))}
    </View>
  );
}
