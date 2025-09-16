import { useState, useEffect } from "preact/hooks";
import PagesSection from "./PagesSection.tsx";
import CreatePageModal from "./CreatePageModal.tsx";

interface Page {
  id: string;
  title: string;
  description: string;
  type: "visualization" | "external_link";
  content: string;
}

export default function AdminPagesClient() {
  const [pages, setPages] = useState<Page[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreatePageModal, setShowCreatePageModal] = useState(false);
  const [newPage, setNewPage] = useState({
    title: "",
    description: "",
    type: "visualization" as "visualization" | "external_link"
  });

  useEffect(() => {
    fetchPages();
  }, []);

  async function fetchPages() {
    const res = await fetch("/api/pages");
    if (res.ok) {
      const data = await res.json();
      setPages(data);
    }
  }

  async function handleCreatePage() {
    if (!newPage.title || !newPage.description) return;
    const res = await fetch("/api/pages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newPage)
    });
    if (res.ok) {
      setShowCreatePageModal(false);
      setNewPage({ title: "", description: "", type: "visualization" });
      fetchPages();
    }
  }

  async function handleDeletePage(id: string) {
    if (confirm("Tem certeza que deseja excluir esta página?")) {
      const res = await fetch(`/api/pages/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchPages();
      }
    }
  }

  async function handleDuplicatePage(id: string) {
    const res = await fetch(`/api/pages/${id}/duplicate`, { method: "POST" });
    if (res.ok) {
      fetchPages();
    }
  }

  function handleEditPage(id: string) {
    globalThis.open(`/admin/pages/${id}/edit`);
  }

  return (
    <div class="min-h-full flex">
      <PagesSection
        pages={pages}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        onOpenPage={(id) => globalThis.open(`/page/${id}`, "_blank")}
        onCreatePage={() => setShowCreatePageModal(true)}
        onEditPage={handleEditPage}
        onDeletePage={handleDeletePage}
        onDuplicatePage={handleDuplicatePage}
      />
      <CreatePageModal
        show={showCreatePageModal}
        newPage={newPage}
        setNewPage={setNewPage}
        onClose={() => setShowCreatePageModal(false)}
        onCreate={handleCreatePage}
      />
    </div>
  );
}
