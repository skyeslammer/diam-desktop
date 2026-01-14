import { useState, ReactNode } from "react";
import "./App.css";

interface ButtonProps {
  text: string;
  onClick?: () => void;
  disabled?: boolean;
}

interface LinkProps {
  text: string;
  href?: () => void;
  disabled?: boolean;
}

interface TextEditProps {
  value?: string;
  placeholder: string;
  width: number;
  type: string;
  style: TextEditStyle;
  onChange: (self: any) => void;
}

interface SwitchProps {
  activeByDefault?: boolean;
  onChange?: (active: boolean) => void;
  className?: string;
}

interface IconButtonProps {
  src: string;
  onClick: () => void;
  size: number;
  children?: ReactNode;
  tooltipPosition?: "top" | "bottom" | "left" | "right";
  className?: string;
}

export enum TextEditStyle {
  Normal,
  Error,
}

export function Button({ text, onClick, disabled = false }: ButtonProps) {
  if (!disabled) {
    return (
      <button
        className="p-3 px-9 bg-sky-700 rounded-md text-white text-md hover:bg-sky-500 duration-200 cursor-pointer"
        onClick={onClick}
      >
        {text}
      </button>
    );
  } else {
    return (
      <button className="p-3 bg-slate-600 rounded-md text-white cursor-not-allowed">
        {text}
      </button>
    );
  }
}

export function Link({ text, href, disabled }: LinkProps) {
  if (!disabled) {
    return (
      <a
        className="text-sky-700 text-md decoration-none hover:text-sky-500 duration-100 hover:decoration-solid cursor-pointer"
        onClick={href}
      >
        {text}
      </a>
    );
  } else {
    return (
      <a className="text-slate-600 rounded-md text-sm cursor-not-allowed">
        {text}
      </a>
    );
  }
}

export function TextEdit({
  placeholder,
  value,
  width,
  type = "text",
  style = TextEditStyle.Normal,
  onChange,
}: TextEditProps) {
  switch (style) {
    case TextEditStyle.Normal:
      return (
        <input
          type={type}
          value={value}
          placeholder={placeholder}
          className={`p-3 bg-slate-800 text-white border border-transparent focus:border-sky-300 ring-sky-300 rounded w-[${width}px]`}
          onChange={onChange}
        />
      );
    case TextEditStyle.Error:
      return (
        <input
          type={type}
          placeholder={placeholder}
          className={`p-3 bg-slate-800 text-white border-red-600 ring-red-600 rounded w-[${width}px]`}
          onChange={onChange}
        />
      );
  }
}

export function Switch({
  activeByDefault = false,
  onChange,
  className = "",
}: SwitchProps) {
  const [active, setActive] = useState(activeByDefault);

  const handleClick = () => {
    const newActive = !active;
    setActive(newActive);
    if (onChange) {
      onChange(newActive);
    }
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      onClick={handleClick}
      className={`
        relative inline-flex items-center h-6 w-11 rounded-full
        transition-colors duration-200 ease-in-out
        focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 border border-transparent hover:border-slate-400 cursor-pointer
        ${active ? "bg-blue-600" : "bg-slate-600"}
        ${className}
      `}
    >
      <span
        className={`
          inline-block w-4 h-4 transform bg-white rounded-full
          shadow-lg transition-transform duration-200 ease-in-out
          ${active ? "translate-x-6" : "translate-x-0.5"}
        `}
      />
    </button>
  );
}

export function IconButton({
  src,
  onClick,
  size,
  children,
  tooltipPosition = "top",
  className = "",
  disabled = false,
}: IconButtonProps & { disabled?: boolean }) {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className="relative inline-flex items-center justify-center">
      <button
        onClick={onClick}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        disabled={disabled}
        className={`
          p-4 rounded-lg
          transition-all duration-200 ease-in-out
          ${
            disabled
              ? "opacity-50 cursor-not-allowed"
              : "cursor-pointer group hover:bg-slate-500 hover:bg-opacity-20 active:bg-opacity-30 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-opacity-50"
          }
          ${className}
        `}
        aria-label={typeof children === "string" ? children : "Button"}
        title={
          typeof children === "string" && !showTooltip ? children : undefined
        }
      >
        <img
          src={src}
          alt=""
          style={{
            width: `${size}px`,
            height: `${size}px`,
            filter: disabled ? "grayscale(100%)" : "none",
          }}
          className="transition-transform duration-200 group-hover:scale-110 dark-icon"
          draggable="false"
        />
      </button>

      {/* Animated Tooltip с Flexbox */}
      {children && !disabled && (
        <div
          className={`
            absolute z-50
            transition-all duration-200 ease-out
            pointer-events-none
            ${showTooltip ? "opacity-100 scale-100" : "opacity-0 scale-95"}

            /* Flex контейнер для центрирования */
            ${
              tooltipPosition === "left" || tooltipPosition === "right"
                ? "flex items-center h-full"
                : ""
            }
            ${
              tooltipPosition === "top" || tooltipPosition === "bottom"
                ? "flex justify-center w-full"
                : ""
            }

            /* Позиционирование */
            ${
              tooltipPosition === "top" ? "bottom-full left-0 right-0 mb-2" : ""
            }
            ${
              tooltipPosition === "bottom" ? "top-full left-0 right-0 mt-2" : ""
            }
            ${
              tooltipPosition === "left" ? "right-full top-0 bottom-0 mr-2" : ""
            }
            ${
              tooltipPosition === "right" ? "left-full top-0 bottom-0 ml-2" : ""
            }
          `}
        >
          {/* Внутренний контейнер тултипа */}
          <div
            className={`
              px-3 py-1.5
              bg-slate-900 text-white text-sm
              rounded-md shadow-xl
              whitespace-nowrap
              relative
              ${
                tooltipPosition === "left" || tooltipPosition === "right"
                  ? "my-auto" /* Вертикальное центрирование внутри flex */
                  : ""
              }
            `}
          >
            {children}

            {/* Arrow */}
            <div
              className={`
                absolute w-2 h-2 bg-slate-900 transform rotate-45
                ${
                  tooltipPosition === "top"
                    ? "top-full left-1/2 -translate-x-1/2 -mt-1"
                    : ""
                }
                ${
                  tooltipPosition === "bottom"
                    ? "bottom-full left-1/2 -translate-x-1/2 -mb-1"
                    : ""
                }
                ${
                  tooltipPosition === "left"
                    ? "left-full top-1/2 -translate-y-1/2 -ml-1"
                    : ""
                }
                ${
                  tooltipPosition === "right"
                    ? "right-full top-1/2 -translate-y-1/2 -mr-1"
                    : ""
                }
              `}
            />
          </div>
        </div>
      )}
    </div>
  );
}
