"use client";

import { useState, useSyncExternalStore } from "react";
import { Download, Send } from "lucide-react";
import { Notice, SecondaryButton } from "@/features/tools/core/ui";
import { Workbench } from "@/features/tools/kit/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { parseFragment } from "./p2p/link";
import { ManualReceiver, RelayReceiver } from "./p2p/Receiver";
import Sender from "./p2p/Sender";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

/**
 * P2P File Transfer: one browser sends a file straight to another over
 * WebRTC, end-to-end encrypted. The page's mode comes from the URL fragment:
 * none → send; `#<room>.<key>` → receive via the public relays; `#o=<code>` →
 * receive with a no-relay offer code. See p2p/session.ts for the protocol and
 * src/features/tools/README.md (hard rule 1) for why this one tool may talk to
 * the network at all.
 */

const subscribe = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};

export default function P2pFileTransfer() {
  const t = useT();
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => "");
  const [tab, setTab] = useState<"send" | "receive">("send");
  const frag = parseFragment(hash);

  if (frag.kind === "ok") {
    return (
      <Workbench>
        <RelayReceiver key={frag.secret.roomId} secret={frag.secret} />
      </Workbench>
    );
  }
  if (frag.kind === "offer") {
    return (
      <Workbench>
        <ManualReceiver key={frag.code} initialCode={frag.code} />
      </Workbench>
    );
  }

  return (
    <Workbench>
      {frag.kind === "invalid" && (
        <Notice tone="error">
          {t("This link is incomplete or was changed, so it can't find the sender. Ask the sender to copy the whole link again (it ends with a long code after the #).")}{" "}
          <SecondaryButton className="mt-2" onClick={() => (window.location.hash = "")}>
            {t("Send a file instead")}
          </SecondaryButton>
        </Notice>
      )}
      {frag.kind === "none" && (
        <>
          <SegmentedControl
            size="sm"
            value={tab}
            onChange={setTab}
            options={[
              { value: "send", label: msg("Send a file"), icon: <Send size={14} /> },
              { value: "receive", label: msg("Receive with a code"), icon: <Download size={14} /> },
            ]}
          />
          {tab === "send" ? <Sender /> : <ManualReceiver />}
        </>
      )}
    </Workbench>
  );
}
