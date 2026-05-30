import { Button } from "@/components/ui/button"

export default function Page() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-8 p-6 text-center">
      <div className="flex flex-col items-center gap-3">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-primary text-2xl text-primary-foreground font-bold">
          C
        </div>
        <h1 className="text-4xl font-bold tracking-tight">CoachAI</h1>
        <p className="max-w-sm text-muted-foreground">
          הכלי החכם שמלווה אותך בדרך להצלחה — אימון אישי מבוסס AI, בכל זמן ובכל מקום.
        </p>
      </div>

      <div className="flex gap-3">
        <Button size="lg" render={<a href="/signup" />}>
          התחל עכשיו
        </Button>
        <Button size="lg" variant="outline" render={<a href="/login" />}>
          התחברות
        </Button>
      </div>

      <p className="text-xs text-muted-foreground">
        לחץ <kbd className="rounded border px-1 font-mono">d</kbd> להחלפת מצב כהה/בהיר
      </p>
    </div>
  )
}
