import { useEffect, useRef, useState } from "preact/hooks";

interface CodeEditorProps {
  initialCode?: string;
  language?: string;
  theme?: string;
  height?: string;
  width?: string;
  setEditor: (editor: { getValue: () => string }) => void;
}

export default function CodeEditor({
  initialCode = "// Welcome to the code editor!\nconsole.log('Hello, World!');",
  language = "javascript",
  theme = "vs-dark",
  height = "400px",
  width = "100%",
  setEditor: externalSetEditor
}: CodeEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [editor, setEditor] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load Monaco Editor from CDN
    const loadMonaco = async () => {
      try {
        // Add Monaco Editor CSS
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href =
          "https://cdn.jsdelivr.net/npm/monaco-editor@0.44.0/min/vs/editor/editor.main.css";
        document.head.appendChild(link);

        // Load Monaco Editor JavaScript
        const script = document.createElement("script");
        script.src =
          "https://cdn.jsdelivr.net/npm/monaco-editor@0.44.0/min/vs/loader.js";

        script.onload = () => {
          // Configure Monaco loader
          (globalThis as any).require.config({
            paths: {
              vs: "https://cdn.jsdelivr.net/npm/monaco-editor@0.44.0/min/vs"
            }
          });

          // Load Monaco Editor
          (globalThis as any).require(["vs/editor/editor.main"], () => {
            if (editorRef.current) {
              const monacoEditor = (globalThis as any).monaco.editor.create(
                editorRef.current,
                {
                  value: initialCode,
                  language: language,
                  theme: theme,
                  automaticLayout: true,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  fontSize: 14,
                  lineNumbers: "on",
                  roundedSelection: false,
                  scrollbar: {
                    vertical: "visible",
                    horizontal: "visible"
                  },
                  wordWrap: "on"
                }
              );

              setEditor(monacoEditor);
              externalSetEditor(monacoEditor);
              setIsLoading(false);
            }
          });
        };

        document.head.appendChild(script);
      } catch (error) {
        console.error("Failed to load Monaco Editor:", error);
        setIsLoading(false);
      }
    };

    // Only load if Monaco is not already loaded
    if (!(globalThis as any).monaco) {
      loadMonaco();
    } else {
      // Monaco is already loaded, create editor directly
      if (editorRef.current) {
        const monacoEditor = (globalThis as any).monaco.editor.create(
          editorRef.current,
          {
            value: initialCode,
            language: language,
            theme: theme,
            automaticLayout: true,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            fontSize: 14,
            lineNumbers: "on",
            roundedSelection: false,
            scrollbar: {
              vertical: "visible",
              horizontal: "visible"
            },
            wordWrap: "on"
          }
        );

        setEditor(monacoEditor);
        externalSetEditor(monacoEditor);
        setIsLoading(false);
      }
    }

    // Cleanup function
    return () => {
      if (editor) {
        editor.dispose();
      }
    };
  }, []);

  // Update editor when props change
  useEffect(() => {
    if (editor && !isLoading) {
      const currentValue = editor.getValue();
      if (currentValue !== initialCode) {
        editor.setValue(initialCode);
      }

      const model = editor.getModel();
      if (model) {
        (globalThis as any).monaco.editor.setModelLanguage(model, language);
      }

      (globalThis as any).monaco.editor.setTheme(theme);
    }
  }, [editor, initialCode, language, theme, isLoading]);

  function handleSubmitValue() {
    return console.log(editor ? editor.getValue() : "No editor instance");
  }

  return (
    <div style={{ height, width }} class="flex flex-col gap-2 relative">
      {isLoading && (
        <div
          class="loading-container"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "100%",
            backgroundColor: "#1e1e1e",
            color: "#ffffff",
            fontSize: "14px"
          }}
        >
          Carregando Editor...
        </div>
      )}
      <div
        ref={editorRef}
        style={{
          width: "100%",
          height: "100%",
          display: isLoading ? "none" : "block"
        }}
      />
      <button
        class="bg-blue-500 opacity-20 hover:opacity-100 text-white font-bold py-2 px-4 rounded absolute top-2 right-2"
        type="button"
        onClick={handleSubmitValue}
      >
        Salvar script
      </button>
    </div>
  );
}
