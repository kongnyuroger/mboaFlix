import { Compass } from "lucide-react";

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-20 text-center text-muted-foreground">
      <Compass className="size-8" strokeWidth={1.5} />
      <p>{message}</p>
    </div>
  );
}
