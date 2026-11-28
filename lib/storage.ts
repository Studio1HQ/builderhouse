import "server-only";
import { Files } from "files-sdk";
import { neon } from "files-sdk/neon";

/**
 * Neon Object Storage (S3-compatible), bucket `uploads` (private, declared in neon.ts).
 * Credentials/endpoint/region come from the AWS_* env vars written by `neon deploy`.
 */
let files: Files | null = null;
export function uploads(): Files {
  files ??= new Files({ adapter: neon({ bucket: "uploads" }) });
  return files;
}
