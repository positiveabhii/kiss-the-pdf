import type { ToolLoaders } from "../types";

/** Tool id (from src/config/toolsets) → lazy component import. One chunk per tool. */
export const secureTools: ToolLoaders = {
  "password-generator": () => import("./PasswordGenerator"),
  // <generators>
  // </generators>
  // <crypto>
  "encrypt-file": () => import("./EncryptFile"),
  "decrypt-file": () => import("./DecryptFile"),
  "encrypt-text": () => import("./EncryptText"),
  "decrypt-text": () => import("./DecryptText"),
  // </crypto>
  // <keys>
  "totp-generator": () => import("./TotpGenerator"),
  "key-pair-generator": () => import("./KeyPairGenerator"),
  // </keys>
  // <images>
  "exif-viewer": () => import("./ExifViewer"),
  "exif-remover": () => import("./ExifRemover"),
  "image-redact": () => import("./ImageRedact"),
  // </images>
  // <files>
  // </files>
};
