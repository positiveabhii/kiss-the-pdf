/**
 * "Save to Photos": copies finished image files into the phone's photo library
 * (Photos on iOS, the gallery / Pictures on Android) with expo-media-library.
 *
 * Permission is write-only and is asked for only when the person taps the
 * button: on iOS that is the "add photos only" prompt, and on Android 10+ no
 * read access is requested (Android 9 and older need WRITE_EXTERNAL_STORAGE).
 * The app never reads the library through this module.
 *
 * expo-media-library is imported lazily so that screens (and Node tests) that
 * import this file don't load the native module until it is used.
 */

export type PhotoSource = { uri: string; name?: string; mimeType: string };

/** Formats the system photo library accepts. ZIP, PDF, SVG and JPEG 2000 are not offered. */
const PHOTO_EXT = /\.(png|jpe?g|webp|gif|heic|heif)$/i;
const PHOTO_MIME = /^image\/(png|jpe?g|webp|gif|heic|heif)$/i;

/** True if a file can go into Photos. Checks the MIME type and, when there is a name, its extension. */
export function isPhotoFile(f: PhotoSource): boolean {
  if (!PHOTO_MIME.test(f.mimeType)) return false;
  const name = f.name ?? f.uri;
  return PHOTO_EXT.test(name.split("?")[0]);
}

export function photoFiles<F extends PhotoSource>(files: F[]): F[] {
  return files.filter(isPhotoFile);
}

export type SaveToPhotosResult =
  | { kind: "saved"; count: number; failed: number }
  /** The person said no. `canAskAgain` is false when only the Settings app can change it. */
  | { kind: "denied"; canAskAgain: boolean }
  | { kind: "none" };

/** Asks for write-only access, if not granted yet. */
async function ensureWriteAccess(): Promise<{ granted: boolean; canAskAgain: boolean }> {
  const ML = await import("expo-media-library");
  const current = await ML.getPermissionsAsync(true, ["photo"]);
  if (current.granted) return { granted: true, canAskAgain: true };
  if (!current.canAskAgain) return { granted: false, canAskAgain: false };
  const asked = await ML.requestPermissionsAsync(true, ["photo"]);
  return { granted: asked.granted, canAskAgain: asked.canAskAgain };
}

/**
 * Saves every photo file in `files` to the library. Non-image files are
 * skipped. Throws only if every file failed (with the first error).
 */
export async function saveToPhotos(files: PhotoSource[]): Promise<SaveToPhotosResult> {
  const photos = photoFiles(files);
  if (!photos.length) return { kind: "none" };
  const access = await ensureWriteAccess();
  if (!access.granted) return { kind: "denied", canAskAgain: access.canAskAgain };
  const { Asset } = await import("expo-media-library");
  let count = 0;
  let firstError: unknown = null;
  for (const f of photos) {
    try {
      await Asset.create(f.uri);
      count++;
    } catch (e) {
      firstError ??= e;
    }
  }
  if (!count && firstError) throw firstError;
  return { kind: "saved", count, failed: photos.length - count };
}
