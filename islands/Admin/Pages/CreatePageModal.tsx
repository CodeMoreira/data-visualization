import { FunctionalComponent } from "preact";

interface CreatePageModalProps {
  show: boolean;
  newPage: {
    title: string;
    description: string;
    type: "visualization" | "external_link";
  };
  setNewPage: (page: {
    title: string;
    description: string;
    type: "visualization" | "external_link";
  }) => void;
  onClose: () => void;
  onCreate: () => void;
}

const CreatePageModal: FunctionalComponent<CreatePageModalProps> = ({
  show,
  newPage,
  setNewPage,
  onClose,
  onCreate
}) => {
  if (!show) return null;
  return (
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-slate-800 rounded-lg p-6 w-full max-w-md">
        <h3 class="text-lg font-semibold mb-4">Nova Página</h3>
        <div class="space-y-4">
          <input
            type="text"
            placeholder="Título"
            value={newPage.title}
            onInput={(e) =>
              setNewPage({
                ...newPage,
                title: (e.target as HTMLInputElement).value
              })
            }
            class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
          />
          <textarea
            placeholder="Descrição"
            value={newPage.description}
            onInput={(e) =>
              setNewPage({
                ...newPage,
                description: (e.target as HTMLTextAreaElement).value
              })
            }
            class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white h-24"
          />
          <select
            value={newPage.type}
            onChange={(e) =>
              setNewPage({
                ...newPage,
                type: (e.target as HTMLSelectElement).value as
                  | "visualization"
                  | "external_link"
              })
            }
            class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
          >
            <option value="visualization">Visualização</option>
            <option value="external_link">Link Externo</option>
          </select>
        </div>
        <div class="flex justify-end space-x-3 mt-6">
          <button
            type="button"
            onClick={onClose}
            class="px-4 py-2 text-slate-300 hover:text-white"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onCreate}
            class="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg"
          >
            Criar
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreatePageModal;
