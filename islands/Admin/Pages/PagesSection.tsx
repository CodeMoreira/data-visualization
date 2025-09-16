import { FunctionalComponent } from "preact";
import { Page } from "../../../utils/db.ts";

interface PagesSectionProps {
  pages: Page[];
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  onOpenPage: (id: string) => void;
  onCreatePage: () => void;
  onEditPage: (id: string) => void;
  onDeletePage: (id: string) => void;
  onDuplicatePage: (id: string) => void;
}

function PageCard({
  page,
  onOpenPage,
  onEditPage,
  onDeletePage,
  onDuplicatePage
}: {
  page: Page;
  onOpenPage: (id: string) => void;
  onEditPage: (id: string) => void;
  onDeletePage: (id: string) => void;
  onDuplicatePage: (id: string) => void;
}) {
  return (
    <div class="h-full grid grid-cols-1 grid-rows-[1fr_auto] rounded-lg border border-slate-700 cursor-pointer overflow-hidden">
      <div
        class="h-full bg-slate-800 p-6 hover:bg-slate-700 transition-colors flex flex-col justify-between"
        onClick={() => onOpenPage(page.id)}
      >
        <div>
          <h3 class="text-lg font-semibold">{page.title}</h3>
          <p class="text-slate-400 text-sm mb-4">{page.description}</p>
        </div>

        <span
          class={`px-2 py-1 rounded w-fit text-xs ${
            page.type === "visualization" ? "bg-blue-600" : "bg-green-600"
          }`}
        >
          {page.type === "visualization" ? "Visualização" : "Link Externo"}
        </span>
      </div>
      <div class="w-full flex">
        <button
          type="button"
          onClick={() => onEditPage(page.id)}
          class="w-full px-4 py-2 bg-slate-700 hover:bg-slate-600 text-center"
        >
          Editar
        </button>
        <button
          type="button"
          onClick={() => onDuplicatePage(page.id)}
          class="w-full px-4 py-2 bg-slate-700 hover:bg-slate-600 text-center"
        >
          Duplicar
        </button>
        <button
          type="button"
          onClick={() => onDeletePage(page.id)}
          class="w-full px-4 py-2 bg-red-600 hover:bg-red-500 text-red-100 text-center"
        >
          Excluir
        </button>
      </div>
    </div>
  );
}

const PagesSection: FunctionalComponent<PagesSectionProps> = ({
  pages,
  searchTerm,
  setSearchTerm,
  onOpenPage,
  onCreatePage,
  onEditPage,
  onDeletePage,
  onDuplicatePage
}) => {
  const filteredPages = pages.filter((page) =>
    page.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div class="w-full h-full">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold">Páginas</h2>
        <button
          type="button"
          onClick={onCreatePage}
          class="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
        >
          + Nova Página
        </button>
      </div>
      <div class="mb-6">
        <input
          type="text"
          placeholder="Buscar páginas..."
          value={searchTerm}
          onInput={(e) => setSearchTerm((e.target as HTMLInputElement).value)}
          class="w-full max-w-md px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-400"
        />
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPages.map((page) => (
          <PageCard
            key={page.id}
            page={page}
            onOpenPage={onOpenPage}
            onEditPage={onEditPage}
            onDeletePage={onDeletePage}
            onDuplicatePage={onDuplicatePage}
          />
        ))}
      </div>
    </div>
  );
};

export default PagesSection;
