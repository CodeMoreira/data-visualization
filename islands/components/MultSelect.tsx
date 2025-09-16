import { useState } from "preact/hooks";
import { generatePastelColor } from "./../../utils/index.ts";

interface MultSelectProps {
  options: { value: string; label: string }[];
  selected: string[];
  onChange: (selected: string[]) => void;
}

function ItemSelected({
  item,
  color,
  onClick
}: {
  item: string;
  color: string;
  onClick: () => void;
}) {
  return (
    <div
      class="flex gap-2 items-center px-4 py-2 cursor-pointer rounded-full text-sm"
      style={{ backgroundColor: color }}
      onClick={onClick}
    >
      {item}
      <div class="text-xs text-white font-bold">X</div>
    </div>
  );
}

export function MultSelect({ options, selected, onChange }: MultSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [colors, setColors] = useState({} as Record<string, string>);

  const handleToggle = () => {
    setIsOpen(!isOpen);
  };

  const handleOptionClick = (option: string) => {
    if (selected.includes(option)) {
      setColors(() => {
        const newColors = { ...colors };
        delete newColors[option];
        return newColors;
      });
      onChange(selected.filter((item) => item !== option));
    } else {
      setColors((prevColors) => ({
        ...prevColors,
        [option]: generatePastelColor()[0]
      }));
      onChange([...selected, option]);
    }
  };

  return (
    <div class="relative">
      <button
        type="button"
        class="bg-slate-700 border border-slate-600 rounded-lg px-4 py-2 text-white flex items-center justify-between gap-2 w-full"
        onClick={handleToggle}
      >
        <div class="flex gap-2 items-center">
          {selected.length > 0
            ? selected.map((item) => {
                const value = options.find((option) => option.value === item);

                return (
                  <ItemSelected
                    key={item}
                    item={value?.label ?? item}
                    color={colors[item]}
                    onClick={() => handleOptionClick(item)}
                  />
                );
              })
            : "Selecione"}
        </div>
        {isOpen ? "▲" : "▼"}
      </button>
      {isOpen && (
        <div class="absolute z-10 w-full bg-slate-700 border border-slate-600 rounded-lg">
          {options.map(({ value, label }) => (
            <div
              class="px-4 py-2 hover:bg-slate-600 cursor-pointer"
              onClick={() => handleOptionClick(value)}
            >
              {label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
