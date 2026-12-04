import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

/** Prominent "New check": confirms, then replaces the current check. Saved resumes are never deleted. */
export function NewCheckButton({ onConfirm, note, label = "New check" }: { onConfirm: () => void; note?: string; label?: string }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button className="h-10 shrink-0"><RotateCcw className="h-4 w-4" />{label}</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Start a new check?</AlertDialogTitle>
          <AlertDialogDescription>
            {note ?? "This replaces your current check. Unsaved edits will be lost."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep this check</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Start new check</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
