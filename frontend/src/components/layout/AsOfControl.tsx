import { useAsOf } from "../../hooks/useAsOf";
import { Button } from "../ui/Button";
import { CalendarIcon } from "../ui/icons";

export function AsOfControl() {
  const { asOf, isDefault, resetAsOf, setAsOf } = useAsOf();

  return (
    <div className="flex items-center gap-2">
      <label
        htmlFor="as-of-date"
        className="hidden text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500 sm:block"
      >
        As of
      </label>
      <div className="group relative">
        <CalendarIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-accent-600 transition-colors group-focus-within:text-accent-700" />
        <input
          id="as-of-date"
          type="date"
          value={asOf}
          onChange={(event) => {
            if (event.target.value) {
              setAsOf(event.target.value);
            }
          }}
          className="h-9 w-[9.75rem] rounded-xl border border-slate-200 bg-white/90 pl-9 pr-2 text-sm text-slate-800 shadow-sm transition-shadow focus:border-accent-400 focus:outline-none focus:ring-4 focus:ring-accent-400/15"
        />
      </div>
      {!isDefault && (
        <Button
          variant="ghost"
          size="sm"
          onClick={resetAsOf}
          className="hidden sm:inline-flex"
        >
          Reset
        </Button>
      )}
    </div>
  );
}
