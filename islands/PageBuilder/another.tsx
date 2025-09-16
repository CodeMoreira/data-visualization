// deno-lint-ignore-file no-explicit-any
import { h, cloneElement, toChildArray, isValidElement } from "preact";
import { useEffect, useState, useRef } from "preact/hooks";
import { generatePastelColor } from "../../utils/index.ts";
import { ComponentChildren } from "preact/src/index.d.ts";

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
}

export function BarChart({ data }: BarChartProps) {
  const maxTotal = Math.max(...data.map((d) => d.value));
  const colors = new Map(data.map((d) => [d.name, generatePastelColor()]));
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div class="w-full h-full flex items-end justify-center">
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
  supportChildren?: boolean;
  editableProps: Record<string, EditableProp>;
  defaultProps?: Record<string, any>;
}

interface PageElement {
  element: string;
  props: Record<string, any>;
}

export type Content = Record<string, string[]>;

export interface PageBuilderProps {
  elements: Record<string, ElementDefinition>;
  onChange?: (content: Content) => void;
  wrapperStyle?: preact.JSX.CSSProperties;
}

const defaultContainerId = crypto.randomUUID();

export default function PageBuilder({
  elements: externalElements,
  onChange,
  wrapperStyle
}: PageBuilderProps) {
  const elements: Record<string, ElementDefinition> = {
    Container: {
      element: DefaultContainer,
      supportChildren: true,
      editableProps: {
        width: { type: "string" },
        height: { type: "string" },
        backgroundColor: { type: "color" },
        padding: { type: "string" },
        direction: {
          type: "enum",
          options: ["row", "column"]
        },
        gap: { type: "string" },
        justifyContent: {
          type: "enum",
          options: ["flex-start", "center", "flex-end", "space-between"]
        },
        alignItems: {
          type: "enum",
          options: ["flex-start", "center", "flex-end"]
        }
      },
      defaultProps: {
        width: "100%",
        height: "200px",
        backgroundColor: "#00000000",
        padding: "8px",
        direction: "row",
        gap: "8px",
        justifyContent: "flex-start",
        alignItems: "flex-start"
      }
    },
    ...externalElements
  };

  const [elementsInPage, setElementsInPage] = useState<
    Record<string, Omit<PageElement, "id">>
  >(() => {
    // Ensure a default container always exists
    return {
      [defaultContainerId]: {
        element: "Container",
        props: { ...(elements.Container?.defaultProps || {}) }
      }
    };
  });
  const [content, setContent] = useState<Content>({
    main: [defaultContainerId]
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [draggingParentId, setDraggingParentId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const handleDropNew = (element: string, parentId: string) => {
    const id = crypto.randomUUID();
    const newElement: PageElement = {
      element,
      props: { ...(elements[element]?.defaultProps || {}) }
    };
    setElementsInPage((prev) => ({
      ...prev,
      [id]: newElement
    }));
    setContent((prev) => ({
      ...prev,
      [parentId]: [...(prev[parentId] || []), id]
    }));
  };

  const handleDelete = (id: string) => {
    setElementsInPage((prev) => {
      const updated = { ...prev };
      delete updated[id];
      return updated;
    });
    if (selectedId === id) setSelectedId(null);
  };

  const handlePropChange = (id: string, key: string, value: any) => {
    setElementsInPage((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        props: {
          ...prev[id].props,
          [key]: value
        }
      }
    }));
  };

  const handleDragStart = (id: string, parentId: string) => {
    setDraggingId(id);
    setDraggingParentId(parentId);
  };

  const handleDragOver = (id: string) => {
    const [idSplited] = id.split("/");
    if (draggingId && draggingId !== idSplited) {
      setDragOverId(id);
    }
  };

  const handleDropSort = (targetId: string, parentId: string) => {
    const [id, place] = targetId.split("/");
    if (!draggingParentId || !draggingId || draggingId === id) return;

    setContent((prev) => {
      const targetParent = prev[parentId];
      const draggingParent = prev[draggingParentId];
      if (!targetParent || !draggingParent) return prev;

      const draggingIndex = draggingParent.findIndex((el) => el === draggingId);
      const targetIndex = targetParent.findIndex((el) => el === id);

      if (draggingIndex === -1 || targetIndex === -1) return prev;

      // Determine the new position of the element
      let newPosition;
      if (place === "before") {
        newPosition = targetIndex;
      } else if (place === "after") {
        newPosition = targetIndex + 1;
      } else {
        throw new Error("Invalid place value");
      }

      // If the parent is the same, we just reorder
      if (parentId === draggingParentId) {
        const updated = [...targetParent];
        const [removed] = updated.splice(draggingIndex, 1);

        updated.splice(newPosition, 0, removed);
        return { ...prev, [parentId]: updated };
      }

      // If the parent is different, we need to remove the element from the old parent and add it to the new parent
      // next to the target element
      const updated = [...targetParent];
      const [removed] = draggingParent.splice(draggingIndex, 1);
      updated.splice(newPosition, 0, removed);
      return {
        ...prev,
        [draggingParentId]: draggingParent,
        [parentId]: updated
      };
    });

    setDragOverId(null);
    setDraggingId(null);
    setDraggingParentId(null);
  };

  const selectedElement: Omit<PageElement, "id"> | null = selectedId
    ? elementsInPage[selectedId]
    : null;

  const PlaceArea = ({
    id,
    parentId,
    place
  }: {
    id: string;
    parentId: string;
    place: "before" | "after";
  }) => {
    const ref = useRef<HTMLDivElement>(null);
    const currentId = `${id}/${place}`;

    console.log({ id, draggingId, dragOverId });

    const horizontal =
      ref.current?.parentElement?.style.flexDirection === "row";

    return (
      <div
        ref={ref}
        onDragOver={(e) => {
          e.preventDefault();
          if (draggingId === id || dragOverId === id) return;

          console.log("drag over");
          handleDragOver(currentId);
        }}
        onDrop={() => handleDropSort(currentId, parentId)}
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
    id,
    parentId
  }: {
    index: number;
    children: ComponentChildren;
    id: string;
    parentId: string;
  }) => {
    const normalizedChildren = toChildArray(children);

    return (
      <>
        {index === 0 && (
          <PlaceArea id={id} parentId={parentId} place="before" />
        )}

        {normalizedChildren.map((child) => {
          if (isValidElement(child)) {
            cloneElement(child, {
              ...elementsInPage[id].props,
              style: {
                ...elementsInPage[id].props.style,
                border: "2px dashed red"
              },
              onClick: () => setSelectedId(id),
              draggable: true,
              onDragStart: () => handleDragStart(id, parentId),
              onDragEnd: () => console.log("drag end")
            });
          }
          return child;
        })}

        <PlaceArea id={id} parentId={parentId} place="after" />
      </>
    );
  };

  // <div
  //   ref={wrapperRef}
  //   style={{ position: "relative", display: "inline-block" }}
  // >
  //   {children}

  //   {/* Border */}
  //   <div
  //     style={{
  //       position: "absolute",
  //       top: 0,
  //       left: 0,
  //       width: firstChild?.offsetWidth ?? 0,
  //       height: firstChild?.offsetHeight ?? 0,
  //       pointerEvents: "none",
  //       zIndex: 99
  //     }}
  //     class={`border border-dashed ${
  //       selectedId === id ? "border-blue-500" : "border-gray-700"
  //     } ${dragOverId === id ? "bg-blue-500 opacity-50" : ""}`}
  //   />

  //   {/* Drag Handle */}
  //   <div
  //     draggable
  //     onDragStart={() => {
  //       handleDragStart(id, parentId);
  //     }}
  //     class="bg-gray-600 cursor-grab"
  //     style={{
  //       width: "1rem",
  //       height: "1rem",
  //       position: "absolute",
  //       top: 0,
  //       left: "-1rem",
  //       borderRadius: "4px"
  //     }}
  //     title="Drag to move"
  //   ></div>
  // </div>

  const RenderContent = ({
    parentId,
    id,
    index
  }: {
    parentId: string;
    id: string;
    index: number;
  }) => {
    const selectedElement = elementsInPage[id]?.element;

    if (!selectedElement) {
      // remove element from content
      setContent((prev) => ({
        ...prev,
        [parentId]: prev[parentId]?.filter((el) => el !== id)
      }));

      return null;
    }

    const Element = elements[selectedElement].element;
    const supportChildren = elements[selectedElement].supportChildren;

    return (
      <ElementWrapper index={index} id={id} parentId={parentId}>
        {supportChildren ? (
          <Element {...elementsInPage[id].props}>
            {content[id]?.map((element, index) => {
              return (
                <RenderContent
                  key={element}
                  parentId={id}
                  id={element}
                  index={index}
                />
              );
            })}
          </Element>
        ) : (
          <Element {...elementsInPage[id].props} />
        )}
      </ElementWrapper>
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
          class="retative min-h-full border-2 border-dashed border-gray-600 p-4"
          style={{
            gap: "8px",
            ...wrapperStyle,
            display: "flex",
            flexDirection: "column"
          }}
          onDragOver={(e) => {
            e.preventDefault();
            handleDragOver("main");
          }}
          onDrop={(e) => {
            e.preventDefault();
            const component = e.dataTransfer?.getData("component");
            component && handleDropNew(component, "main");
          }}
        >
          {content["main"]?.map((element, index) => {
            return (
              <RenderContent
                key={element}
                parentId="main"
                id={element}
                index={index}
              />
            );
          })}
        </div>
      </div>

      {/* Right Panel */}
      <div class="w-1/5 bg-gray-800 p-2 border-l border-gray-700">
        <h2 class="font-bold mb-2">Properties</h2>
        {selectedElement ? (
          <div>
            <p class="font-semibold mb-2">{selectedElement.element}</p>
            {Object.entries(
              elements[selectedElement.element].editableProps
            ).map(([key, def]) => {
              const val =
                selectedElement.props[key] ??
                elements[selectedElement.element].defaultProps?.[key];

              return (
                <div key={key} class="mb-2">
                  <label class="block text-sm">{key}</label>
                  {def.type === "string" && (
                    <input
                      type="text"
                      value={val}
                      onInput={(e) =>
                        handlePropChange(
                          selectedId!,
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
                          selectedId!,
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
                          selectedId!,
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

                          handlePropChange(selectedId!, key, colorWithAlpha);
                        }
                        if (alpha) {
                          const rgba = hexToRgba(val);

                          handlePropChange(
                            selectedId!,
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
                  {def.type === "array" && (
                    <textarea
                      value={JSON.stringify(val)}
                      onInput={(e) =>
                        handlePropChange(
                          selectedId!,
                          key,
                          (e.target as HTMLInputElement).value
                        )
                      }
                    />
                  )}
                  {def.type === "boolean" && (
                    <input
                      type="checkbox"
                      checked={val}
                      onChange={(e) =>
                        handlePropChange(
                          selectedId!,
                          key,
                          (e.target as HTMLInputElement).checked
                        )
                      }
                    />
                  )}
                </div>
              );
            })}
            {selectedElement.element && (
              <button
                type="button"
                class="mt-2 px-2 py-1 bg-red-500 text-white rounded"
                onClick={() => handleDelete(selectedId!)}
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
