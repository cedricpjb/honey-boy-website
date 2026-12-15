import Image from "next/image";
import Link from "next/link";
import { useId, type ComponentProps, type ReactNode } from "react";
import menu from "@/content/menu.json";
export { HoneyDrip } from "./honey-drip";

type Appearance = { variant?: "primary" | "secondary" | "ink" };
export function Pill({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<"button"> & Appearance) {
  return (
    <button
      type="button"
      className={`pill pill-${variant} ${className}`}
      {...props}
    />
  );
}

export function PillLink({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<typeof Link> & Appearance) {
  return <Link className={`pill pill-${variant} ${className}`} {...props} />;
}

type Box = ComponentProps<"div">;
export function StickerCard({ className = "", ...props }: Box) {
  return <div className={`sticker ${className}`} {...props} />;
}

export function PhotoTile({
  className = "",
  tilt = "left",
  ...props
}: Box & { tilt?: "left" | "right" }) {
  return <div className={`photo photo-${tilt} ${className}`} {...props} />;
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <span className="eyebrow">{children}</span>;
}

export function StatusPill({
  status,
  children,
}: {
  status: "open" | "closed" | "loading";
  children: ReactNode;
}) {
  return (
    <span className="status" data-status={status}>
      {children}
    </span>
  );
}

const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: menu.currency,
});
export function PriceTag({
  price,
  priceFrom,
}: {
  price: number;
  priceFrom?: boolean;
}) {
  return (
    <span className="price numeric">
      {dollars.format(price)}
      {priceFrom && "+"}
    </span>
  );
}

type Item = {
  name: string;
  description?: string | null;
  price: number | null;
  priceFrom?: boolean;
  soldOut?: boolean;
  photo?: { path: string; alt: string };
};
export function MenuRow({ item, action }: { item: Item; action?: ReactNode }) {
  return (
    <div className="menu-row">
      <div className={item.photo ? "with-photo" : undefined}>
        {item.photo && (
          <Image
            src={item.photo.path}
            alt={item.photo.alt}
            width={96}
            height={96}
          />
        )}
        <div>
          <strong>{item.name}</strong>
          {item.description && <p>{item.description}</p>}
        </div>
      </div>
      {item.price !== null && (
        <PriceTag price={item.price} priceFrom={item.priceFrom} />
      )}
      {item.price === null ? (
        <strong>Ask at the counter</strong>
      ) : item.soldOut ? (
        <strong>Sold out</strong>
      ) : (
        action
      )}
    </div>
  );
}

type StepperProps = {
  label: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
};
export function Stepper({
  label,
  value,
  min = 0,
  max = Infinity,
  onChange,
}: StepperProps) {
  return (
    <div role="group" aria-label={label} className="stepper">
      <button
        type="button"
        aria-label={`Decrease ${label}`}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        −
      </button>
      <output className="numeric" aria-label={label}>
        {value}
      </output>
      <button
        type="button"
        aria-label={`Increase ${label}`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </div>
  );
}

type FieldProps = {
  label: string;
  error?: string;
  id?: string;
  "aria-describedby"?: string;
};
function useField({
  id,
  label,
  error,
  "aria-describedby": description,
}: FieldProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const errorId = error ? `${fieldId}-error` : undefined;
  return {
    label: <label htmlFor={fieldId}>{label}</label>,
    attrs: {
      id: fieldId,
      "aria-invalid": error ? true : undefined,
      "aria-describedby":
        [description, errorId].filter(Boolean).join(" ") || undefined,
    },
    message: error && (
      <span role="status" id={errorId}>
        {error}
      </span>
    ),
  };
}

export function Input({
  label,
  error,
  ...props
}: FieldProps & ComponentProps<"input">) {
  const field = useField({ label, error, ...props });
  return (
    <div className="field">
      {field.label}
      <input {...props} {...field.attrs} />
      {field.message}
    </div>
  );
}
export function Textarea({
  label,
  error,
  ...props
}: FieldProps & ComponentProps<"textarea">) {
  const field = useField({ label, error, ...props });
  return (
    <div className="field">
      {field.label}
      <textarea {...props} {...field.attrs} />
      {field.message}
    </div>
  );
}
export function Select({
  label,
  error,
  ...props
}: FieldProps & ComponentProps<"select">) {
  const field = useField({ label, error, ...props });
  return (
    <div className="field">
      {field.label}
      <select {...props} {...field.attrs} />
      {field.message}
    </div>
  );
}
