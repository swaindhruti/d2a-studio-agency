/** One option in a list of choices that need a line of explanation. */
export function RadioCard({
  name,
  value,
  checked,
  disabled = false,
  required = false,
  onSelect,
  title,
  detail,
  aside,
}: {
  name: string;
  value: string;
  checked: boolean;
  disabled?: boolean;
  required?: boolean;
  onSelect: () => void;
  title: string;
  detail: string;
  aside?: string;
}) {
  return (
    <label className="relative block">
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        required={required}
        onChange={onSelect}
        className="peer absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-default"
      />
      <span className="flex items-center gap-4 rounded-[20px] border border-ink/24 px-5 py-4 transition-colors duration-200 before:size-5 before:flex-none before:rounded-full before:border-[1.5px] before:border-ink/45 before:bg-white peer-checked:border-ink peer-checked:bg-mist peer-checked:before:border-[6px] peer-checked:before:border-brand peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand peer-disabled:opacity-50 peer-[:hover:not(:checked,:disabled)]:bg-mist">
        <span className="min-w-0 flex-1">
          <strong className="block font-bold">{title}</strong>
          <span className="block text-[15px] text-muted">{detail}</span>
        </span>
        {aside && <span className="font-bold whitespace-nowrap">{aside}</span>}
      </span>
    </label>
  );
}
