import type { ToolLoaders } from "../types";

/** Tool id (from src/config/toolsets) → lazy component import. One chunk per tool. */
export const secureTools: ToolLoaders = {
  "password-generator": () => import("./PasswordGenerator"),
  // <generators>
  "passphrase-generator": () => import("./PassphraseGenerator"),
  "random-string-generator": () => import("./RandomStringGenerator"),
  "secret-key-generator": () => import("./SecretKeyGenerator"),
  "pin-generator": () => import("./PinGenerator"),
  "bcrypt-generator": () => import("./BcryptGenerator"),
  "password-strength-checker": () => import("./PasswordStrengthChecker"),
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
  "file-checksum-calculator": () => import("./FileChecksum"),
  "file-type-checker": () => import("./FileTypeChecker"),
  "change-pdf-password": () => import("./ChangePdfPassword"),
  "text-redactor": () => import("./TextRedactor"),
  "p2p-file-transfer": () => import("./P2pFileTransfer"),
  // </files>
};
