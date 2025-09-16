// deno-lint-ignore-file no-explicit-any
import { h } from "preact";
import { useEffect, useState, useRef } from "preact/hooks";
import { generatePastelColor } from "../../utils/index.ts";
import { ComponentChildren } from "preact/src/index.d.ts";
import { PageElement } from "./types.ts";

export const Text = ({
  text,
  size,
  bold = false
}: {
  text: string;
  size: number;
  bold: boolean;
}) => {
  const fontSize = `${size * 0.5}rem`;
  return (
    <span style={{ fontSize, fontWeight: bold ? "bold" : "normal" }}>
      {text}
    </span>
  );
};

interface BarChartProps {
  data: { name: string; value: number; description: string }[];
  width: string;
  height: string;
}

export function BarChart({
  data,
  width = "100%",
  height = "500px"
}: BarChartProps) {
  const maxTotal = Math.max(...data.map((d) => d.value));
  const colors = new Map(data.map((d) => [d.name, generatePastelColor()]));
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div class="flex items-end justify-center" style={{ width, height }}>
      <div class="flex w-full h-full min-w-[400px] items-end gap-4 px-4">
        {data.map(({ name, value, description }) => {
          const barHeight = Math.round((value * 100) / maxTotal);

          return (
            <div
              key={name}
              class="relative flex flex-col items-center justify-end h-full flex-1 min-w-[48px] transition-all duration-200 cursor-pointer rounded-lg"
              style={{
                border: "2px dashed",
                borderColor:
                  hovered === name ? colors.get(name)?.[0] : "transparent"
              }}
              onClick={() => setHovered(name)}
              onMouseEnter={() => setHovered(name)}
              onMouseLeave={() => setHovered(null)}
            >
              <div
                class="transition-all duration-200 rounded-md"
                style={{
                  height: `${barHeight}%`,
                  width: "70%",
                  minWidth: 24,
                  maxWidth: 48,
                  minHeight: 10,
                  backgroundColor: colors.get(name)?.[0],
                  border: "1px solid",
                  borderColor: colors.get(name)?.[1]
                }}
              />
              <div
                class="truncate text-xs w-full text-center mt-2 max-w-[72px]"
                title={`${name} - ${description}`}
              >
                {name}
              </div>
              <div
                class="flex flex-col items-center absolute transition-all duration-200 top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 z-10 px-2 py-1 bg-white border rounded shadow text-xs font-semibold whitespace-nowrap"
                style={{
                  pointerEvents: "none",
                  color: colors.get(name)?.[0],
                  border: "1px solid",
                  borderColor: colors.get(name)?.[1],
                  opacity: hovered === name ? 1 : 0
                }}
              >
                <span class="text-xs">{description}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DefaultContainer({
  children,
  width = "100%",
  height = "500px",
  backgroundColor = "transparent",
  padding = "8px",
  direction = "row",
  gap = "8px",
  justifyContent = "flex-start",
  alignItems
}: {
  children: ComponentChildren;
  width: string;
  height: string;
  backgroundColor: string;
  padding: string;
  direction: "row" | "column";
  gap: string;
  justifyContent: "flex-start" | "center" | "flex-end" | "space-between";
  alignItems: "flex-start" | "center" | "flex-end";
}) {
  return (
    <div
      style={{
        width: `${width}`,
        height: `${height}`,
        backgroundColor,
        padding: `${padding}`,
        display: "flex",
        flexDirection: direction,
        gap: `${gap}`,
        justifyContent,
        alignItems,
        borderRadius: "8px"
      }}
    >
      {children}
    </div>
  );
}

// Types for element definitions
interface EditableProp {
  type: "string" | "enum" | "array" | "number" | "color" | "boolean";
  options?: string[];
}

export interface ElementDefinition {
  element: (props: any) => h.JSX.Element;
  editableProps: Record<string, EditableProp>;
  defaultProps?: Record<string, any>;
}

export interface PageBuilderProps {
  elements: Record<string, ElementDefinition>;
  onChange?: (content: PageElement[]) => void;
  wrapperStyle?: preact.JSX.CSSProperties;
}

export default function PageBuilder({
  elements: externalElements,
  onChange,
  wrapperStyle
}: PageBuilderProps) {
  const elements: Record<string, ElementDefinition> = {
    // Container: {
    //   element: DefaultContainer,
    //   editableProps: {
    //     width: { type: "string" },
    //     height: { type: "string" },
    //     backgroundColor: { type: "color" },
    //     padding: { type: "string" },
    //     direction: {
    //       type: "enum",
    //       options: ["row", "column"]
    //     },
    //     gap: { type: "string" },
    //     justifyContent: {
    //       type: "enum",
    //       options: ["flex-start", "center", "flex-end", "space-between"]
    //     },
    //     alignItems: {
    //       type: "enum",
    //       options: ["flex-start", "center", "flex-end"]
    //     }
    //   },
    //   defaultProps: {
    //     width: "100%",
    //     height: "500px",
    //     backgroundColor: "#00000000",
    //     padding: "8px",
    //     direction: "row",
    //     gap: "8px",
    //     justifyContent: "flex-start",
    //     alignItems: "flex-start"
    //   }
    // },
    ...externalElements
  };

  // const [page, setPage] = useState<PageElement[]>(() => {
  //   // Ensure a default container always exists
  //   const containerId = crypto.randomUUID();
  //   return [
  //     {
  //       id: containerId,
  //       type: "Container",
  //       props: { ...(elements.Container?.defaultProps || {}) }
  //     }
  //   ];
  // });
  const [page, setPage] = useState<PageElement[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const handleDropNew = (type: string) => {
    const def = elements[type];
    const id = crypto.randomUUID();
    const newElement: PageElement = {
      id,
      type,
      props: { ...(def?.defaultProps ?? {}) }
    };
    setPage((prev) => {
      const updated = [...prev, newElement];
      onChange?.(updated);
      return updated;
    });
  };

  const handleDelete = (id: string) => {
    setPage((prev) => {
      const updated = prev.filter((el) => el.id !== id);
      onChange?.(updated);
      return updated;
    });
    if (selectedId === id) setSelectedId(null);
  };

  const handlePropChange = (id: string, key: string, value: any) => {
    setPage((prev) => {
      const updated = prev.map((el) =>
        el.id === id ? { ...el, props: { ...el.props, [key]: value } } : el
      );
      onChange?.(updated);
      return updated;
    });
  };

  const handleDragStart = (id: string) => {
    setDraggingId(id);
  };

  const handleDragOver = (id: string) => {
    if (draggingId && draggingId !== id) {
      setDragOverId(id);
    }
  };

  const handleDropSort = (targetId: string) => {
    if (!draggingId || draggingId === targetId) return;
    const [id, place] = targetId.split("/");

    setPage((prev) => {
      const draggingIndex = prev.findIndex((el) => el.id === draggingId);
      const targetIndex = prev.findIndex((el) => el.id === id);
      if (draggingIndex === -1 || targetIndex === -1) return prev;

      const updated = [...prev];
      const [removed] = updated.splice(draggingIndex, 1);

      // Determine the new position of the element
      let newPosition;
      if (place === "before") {
        newPosition = targetIndex;
      } else if (place === "after") {
        newPosition = targetIndex + 1;
      } else {
        throw new Error("Invalid place value");
      }

      updated.splice(newPosition, 0, removed);
      onChange?.(updated);
      return updated;
    });

    setDragOverId(null);
    setDraggingId(null);
  };

  const handleDropContainerAddChildren = (targetId: string) => {
    if (!draggingId || draggingId === targetId) return;
    const [id, place] = targetId.split("/");

    setPage((prev) => {
      const draggingIndex = prev.findIndex((el) => el.id === draggingId);
      const targetIndex = prev.findIndex((el) => el.id === id);
      if (draggingIndex === -1 || targetIndex === -1) return prev;

      const updated = [...prev];
      const [removed] = updated.splice(draggingIndex, 1);

      // Determine the new position of the element
      let newPosition;
      if (place === "before") {
        newPosition = targetIndex;
      } else if (place === "after") {
        newPosition = targetIndex + 1;
      } else {
        throw new Error("Invalid place value");
      }

      updated.splice(newPosition, 0, removed);
      onChange?.(updated);
      return updated;
    });

    setDragOverId(null);
    setDraggingId(null);
  };

  const selectedElement = page.find((el) => el.id === selectedId);

  const PlaceArea = ({
    horizontal,
    id,
    place
  }: {
    horizontal?: boolean;
    id: string;
    place: "before" | "after";
  }) => {
    const currentId = `${id}/${place}`;

    return (
      <div
        onDragOver={(e) => {
          e.preventDefault();
          handleDragOver(currentId);
        }}
        onDrop={() => handleDropSort(currentId)}
        class={`relative transition-all ${
          horizontal ? "h-full w-[10px]" : "w-full h-[10px]"
        } ${
          dragOverId === currentId && draggingId ? "bg-cyan-600" : "bg-gray-600"
        }`}
      ></div>
    );
  };

  const ElementWrapper = ({
    index,
    children,
    id
  }: {
    index: number;
    children: ComponentChildren;
    id: string;
  }) => {
    const wrapperRef = useRef<HTMLDivElement>(null);
    const [parent, setParent] = useState<HTMLElement | null>(null);

    useEffect(() => {
      if (wrapperRef.current) {
        setParent(wrapperRef.current.parentElement);

        const child = wrapperRef.current.children[0] as HTMLElement;

        // set wrapper styles that match an div style
        wrapperRef.current.style.width = child.style.width;
        wrapperRef.current.style.height = child.style.height;

        // reset child styles and set child width and height to 100%
        child.style.width = "100%";
        child.style.height = "100%";
      }
    }, [wrapperRef]);

    const isHorizontal = parent?.style.flexDirection === "row";

    return (
      <>
        {index === 0 && (
          <PlaceArea id={id} place="before" horizontal={isHorizontal} />
        )}
        <div
          ref={wrapperRef}
          draggable
          onDragStart={() => handleDragStart(id)}
          onDragOver={(e) => {
            e.preventDefault();
            handleDragOver(id);
          }}
          onDrop={() => handleDropSort(id)}
          onDragEnd={() => setDragOverId(null)}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedId(id);
          }}
          class={`border cursor-move ${
            selectedId === id ? "border-blue-500" : "border-gray-700"
          }`}
        >
          {children}
        </div>
        <PlaceArea id={id} place="after" horizontal={isHorizontal} />
      </>
    );
  };

  return (
    <div class="flex h-full w-full bg-gray-900 text-white">
      {/* Left Panel */}
      <div class="w-1/5 bg-gray-800 p-2 border-r border-gray-700">
        <h2 class="font-bold">Components</h2>
        {Object.keys(elements).map((key) => (
          <div
            key={key}
            draggable
            onDragStart={(e) => {
              e.dataTransfer?.setData("component", key);
            }}
            class="p-2 bg-gray-700 border border-gray-600 mb-2 cursor-grab rounded"
          >
            {key}
          </div>
        ))}
      </div>

      {/* Middle Canvas */}
      <div class="flex-1 bg-gray-900 p-4 overflow-auto">
        <div
          class="min-h-full border-2 border-dashed border-gray-600 p-4"
          style={{
            gap: "8px",
            ...wrapperStyle,
            display: "flex",
            flexDirection: "column"
          }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const type = e.dataTransfer?.getData("component");
            if (type) handleDropNew(type);
          }}
        >
          {page.map((el, i) => {
            const Def = elements[el.type]?.element;
            return (
              <ElementWrapper key={el.id} index={i} id={el.id}>
                {Def ? <Def {...el.props} /> : <div>Unknown element</div>}
              </ElementWrapper>
            );
          })}
        </div>
      </div>

      {/* Right Panel */}
      <div class="w-1/5 bg-gray-800 p-2 border-l border-gray-700">
        <h2 class="font-bold mb-2">Properties</h2>
        {selectedElement ? (
          <div>
            <p class="font-semibold mb-2">{selectedElement.type}</p>
            {Object.entries(elements[selectedElement.type].editableProps).map(
              ([key, def]) => {
                const val =
                  selectedElement.props[key] ??
                  elements[selectedElement.type].defaultProps?.[key];

                return (
                  <div key={key} class="mb-2">
                    <label class="block text-sm">{key}</label>
                    {def.type === "string" && (
                      <input
                        type="text"
                        value={val}
                        onInput={(e) =>
                          handlePropChange(
                            selectedElement.id,
                            key,
                            (e.target as HTMLInputElement).value
                          )
                        }
                        class="w-full border border-gray-600 bg-gray-700 p-1 rounded"
                      />
                    )}
                    {def.type === "enum" && (
                      <select
                        value={val}
                        onChange={(e) =>
                          handlePropChange(
                            selectedElement.id,
                            key,
                            (e.target as HTMLSelectElement).value
                          )
                        }
                        class="w-full border border-gray-600 bg-gray-700 p-1 rounded"
                      >
                        <option value="">Select...</option>
                        {def.options?.map((opt) => (
                          <option value={opt}>{opt}</option>
                        ))}
                      </select>
                    )}
                    {def.type === "number" && (
                      <input
                        type="number"
                        class="w-full border border-gray-600 bg-gray-700 p-1 rounded"
                        value={parseInt(val as string)}
                        onInput={(e) =>
                          handlePropChange(
                            selectedElement.id,
                            key,
                            (e.target as HTMLInputElement).value
                          )
                        }
                      />
                    )}
                    {def.type === "color" &&
                      (() => {
                        const hexToRgba = (hex: string) => {
                          const r = parseInt(hex.substring(1, 3), 16);
                          const g = parseInt(hex.substring(3, 5), 16);
                          const b = parseInt(hex.substring(5, 7), 16);
                          const a = parseInt(hex.substring(7, 9), 16) / 255;
                          return { r, g, b, a };
                        };

                        const rgbaToHex = (
                          r: number,
                          g: number,
                          b: number,
                          a: number
                        ) => {
                          // Convert R, G, B to two-digit hex
                          const toHex = (c: number) => {
                            const hex = c.toString(16);
                            return hex.length === 1 ? "0" + hex : hex;
                          };

                          const hexR = toHex(r);
                          const hexG = toHex(g);
                          const hexB = toHex(b);

                          // Convert Alpha to two-digit hex
                          const alphaDecimal = Math.round(a * 255);
                          const hexA = toHex(alphaDecimal);

                          return `#${hexR}${hexG}${hexB}${hexA}`;
                        };

                        const currentRgba = hexToRgba(val);
                        const color = val.substring(0, 7);
                        const alpha = currentRgba.a;

                        const handleChange = ({
                          color,
                          alpha
                        }: {
                          color?: string;
                          alpha?: number;
                        }) => {
                          if (color) {
                            const colorWithAlpha = color + val.substring(7, 9);

                            handlePropChange(
                              selectedElement.id,
                              key,
                              colorWithAlpha
                            );
                          }
                          if (alpha) {
                            const rgba = hexToRgba(val);

                            handlePropChange(
                              selectedElement.id,
                              key,
                              rgbaToHex(rgba.r, rgba.g, rgba.b, alpha)
                            );
                          }
                        };

                        return (
                          <div class="flex flex-col gap-2 pl-2">
                            <label>
                              Cor:{" "}
                              <input
                                type="color"
                                value={color}
                                onInput={(e) =>
                                  handleChange({
                                    color: (e.target as HTMLInputElement).value
                                  })
                                }
                              />
                            </label>
                            <label>
                              Opacidade:{" "}
                              <input
                                type="range"
                                min="0"
                                max="1"
                                step="0.01"
                                value={alpha}
                                onInput={(e) => {
                                  handleChange({
                                    alpha: parseFloat(
                                      (e.target as HTMLInputElement).value
                                    )
                                  });
                                }}
                              />
                            </label>
                          </div>
                        );
                      })()}
                    {def.type === "array" &&
                      (() => {
                        const array = val as string[];
                        return (
                          <div class="flex flex-col gap-2">
                            <div class="flex flex-col gap-2 max-h-[300px] overflow-y-auto">
                              {array.map((item, index) => (
                                <div key={index}>
                                  <input
                                    type="text"
                                    value={item}
                                    onInput={(e) =>
                                      handlePropChange(
                                        selectedElement.id,
                                        key,
                                        (e.target as HTMLInputElement).value
                                      )
                                    }
                                    class="w-full border border-gray-600 bg-gray-700 p-1 rounded"
                                  />
                                  {array.length > 1 && (
                                    <button
                                      type="button"
                                      class="mt-2 px-2 py-1 bg-red-500 text-white rounded"
                                      onClick={() =>
                                        handlePropChange(
                                          selectedElement.id,
                                          key,
                                          array.filter((_, i) => i !== index)
                                        )
                                      }
                                    >
                                      Remove
                                    </button>
                                  )}
                                </div>
                              ))}
                            </div>
                            <button
                              type="button"
                              class="mt-2 px-2 py-1 bg-green-500 text-white rounded"
                              onClick={() =>
                                handlePropChange(selectedElement.id, key, [
                                  ...array,
                                  array[array.length - 1]
                                ])
                              }
                            >
                              Add
                            </button>
                          </div>
                        );
                      })()}
                    {def.type === "boolean" && (
                      <input
                        type="checkbox"
                        checked={val}
                        onChange={(e) =>
                          handlePropChange(
                            selectedElement.id,
                            key,
                            (e.target as HTMLInputElement).checked
                          )
                        }
                      />
                    )}
                  </div>
                );
              }
            )}
            {selectedElement.type && (
              <button
                type="button"
                class="mt-2 px-2 py-1 bg-red-500 text-white rounded"
                onClick={() => handleDelete(selectedElement.id)}
              >
                Delete
              </button>
            )}
          </div>
        ) : (
          <p>No element selected</p>
        )}
      </div>
    </div>
  );
}
