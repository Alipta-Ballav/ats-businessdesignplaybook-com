import { clearGuestScan } from "./guest-scan";
import { clearEditorHandoff } from "./editor-session";
import { forgetUploadedDocuments } from "./uploaded-document";

/** Removes every resume, score and draft kept in this browser; runs on sign-out. */
export async function clearLocalResumeData() {
  try {
    clearGuestScan();
    clearEditorHandoff();
    sessionStorage.removeItem("ft-role");
  } catch { /* storage blocked */ }
  await forgetUploadedDocuments();
}
