import { useState } from "react";
import { Linking, View, type StyleProp, type ViewStyle } from "react-native";
import { ImageDown } from "lucide-react-native";
import { errorMessage } from "@/lib/files";
import { photoFiles, saveToPhotos, type PhotoSource } from "@/lib/save-to-photos";
import { Button, Notice } from "@/ui/primitives";

type Status = { tone: "success" | "warning" | "error"; text: string; settings?: boolean } | null;

/**
 * "Save to Photos" button. Give it finished files, or a function that makes
 * them when tapped (for screens that render the image on demand). Only PNG,
 * JPEG, WebP, GIF and HEIC files are saved; other files are ignored, and the
 * button hides itself when a fixed list has no photos in it.
 */
export function SaveToPhotosButton({
  files,
  title,
  small = true,
  kind = "secondary",
  style,
}: {
  files: PhotoSource[] | (() => Promise<PhotoSource[]>);
  title?: string;
  small?: boolean;
  kind?: "primary" | "secondary" | "ghost";
  style?: StyleProp<ViewStyle>;
}) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status>(null);
  const fixed = Array.isArray(files) ? photoFiles(files) : null;
  if (fixed && !fixed.length) return null;
  const label = title ?? (fixed && fixed.length > 1 ? `Save ${fixed.length} to Photos` : "Save to Photos");

  const go = async () => {
    setBusy(true);
    setStatus(null);
    try {
      const list = Array.isArray(files) ? files : await files();
      const r = await saveToPhotos(list);
      if (r.kind === "none") setStatus({ tone: "warning", text: "There's no photo to save here (only PNG, JPG, WebP, GIF and HEIC go into Photos)." });
      else if (r.kind === "denied")
        setStatus(
          r.canAskAgain
            ? { tone: "warning", text: "Photos access wasn't allowed, so nothing was saved. Tap again to be asked again, or use Save / share." }
            : { tone: "warning", text: "Photos access is turned off for KissThePDF. Allow adding photos in Settings, or use Save / share instead.", settings: true }
        );
      else
        setStatus({
          tone: r.failed ? "warning" : "success",
          text: r.failed ? `Saved ${r.count} to Photos; ${r.failed} couldn't be saved.` : r.count === 1 ? "Saved to Photos." : `Saved ${r.count} images to Photos.`,
        });
    } catch (e) {
      setStatus({ tone: "error", text: `Couldn't save to Photos: ${errorMessage(e)}` });
    } finally {
      setBusy(false);
    }
  };

  const button = <Button small={small} kind={kind} icon={ImageDown} title={label} busy={busy} onPress={go} style={status ? undefined : style} accessibilityLabel={`${label}. Adds the image to your photo library.`} />;
  if (!status) return button;
  return (
    <View style={[{ gap: 6 }, style]}>
      {button}
      <Notice tone={status.tone}>{status.text}</Notice>
      {status.settings ? <Button small kind="ghost" title="Open Settings" onPress={() => Linking.openSettings().catch(() => undefined)} /> : null}
    </View>
  );
}
