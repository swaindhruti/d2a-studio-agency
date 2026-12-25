import { useId, type ComponentProps } from "react";
import { inputClass, labelClass } from "./field";

export function TextField({
  label,
  value,
  onChange,
  ...input
}: Omit<ComponentProps<"input">, "onChange" | "value" | "id" | "className"> & {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <input
        {...input}
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={inputClass}
      />
    </div>
  );
}
