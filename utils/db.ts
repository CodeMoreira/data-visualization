export interface User {
  id: string;
  username: string;
  password: string;
  role: "admin" | "normal";
  accessiblePages: string[]; // IDs das páginas que o usuário normal pode acessar
}

export interface Page {
  id: string;
  title: string;
  description: string;
  type: "visualization" | "external_link";
  content: string; // JSON para visualização, ou URL para link externo
  // Exemplo de content para visualização:
  // { charts: [{ dataSourceId: string, script: string, chartType: string }], textBlocks: [], alignedBoxes: [] }
}

export interface DataSource {
  id: string;
  title: string;
  fetchUrl: string;
}

export interface AppSettings {
  appTitle: string;
  language: string;
}

const kv = await Deno.openKv();

class DataVisualizationDatabase {
  constructor() {
    this.seed();
  }

  async reset() {
    const entries = kv.list({ prefix: [] });
    for await (const entry of entries) {
      await kv.delete(entry.key);
    }
    this.seed();
  }

  private async seed() {
    console.log("🌱 Iniciando seed do banco de dados de visualização...");

    // Verificar se já existe um usuário admin
    const adminUsername = Deno.env.get("ADMIN_USERNAME") || "admin";
    const existingUser = await this.getUserByUsername(adminUsername);

    if (!existingUser) {
      // Criar usuário admin
      const adminPassword = Deno.env.get("ADMIN_PASSWORD") || "adminpass";

      await this.addUser({
        id: crypto.randomUUID(),
        username: adminUsername,
        password: adminPassword,
        role: "admin",
        accessiblePages: []
      });

      console.log(`✅ Usuário admin criado: ${adminUsername}`);
    } else {
      console.log("ℹ️ Usuário admin já existe");
    }

    // Configurar configurações padrão da aplicação
    const settings = await this.getAppSettings();
    if (!settings) {
      await this.updateAppSettings({
        appTitle: "Empresa",
        language: "pt-BR"
      });
      console.log("✅ Configurações padrão da aplicação definidas");
    } else {
      console.log("ℹ️ Configurações da aplicação já existem");
    }

    console.log("🎉 Seed de visualização concluído!");
  }

  // USERS
  async addUser(user: User) {
    await kv.set(["users", user.id], user);
  }

  async getUserById(id: string): Promise<User | null> {
    const res = await kv.get<User>(["users", id]);
    return res.value ?? null;
  }

  async getUserByUsername(username: string): Promise<User | null> {
    const entries = kv.list<User>({ prefix: ["users"] });
    for await (const entry of entries) {
      if (entry.value.username === username) {
        return entry.value;
      }
    }
    return null;
  }

  async getAllUsers(): Promise<User[]> {
    const entries = kv.list<User>({ prefix: ["users"] });
    const result: User[] = [];
    for await (const entry of entries) {
      result.push(entry.value);
    }
    return result;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | null> {
    const user = await this.getUserById(id);
    if (!user) return null;
    const updated = { ...user, ...updates };
    await kv.set(["users", id], updated);
    return updated;
  }

  async deleteUser(id: string): Promise<boolean> {
    await kv.delete(["users", id]);
    return true;
  }

  // PAGES
  async addPage(page: Page) {
    await kv.set(["pages", page.id], page);
  }

  async getPageById(id: string): Promise<Page | null> {
    const res = await kv.get<Page>(["pages", id]);
    return res.value ?? null;
  }

  async getAllPages(): Promise<Page[]> {
    const entries = kv.list<Page>({ prefix: ["pages"] });
    const result: Page[] = [];
    for await (const entry of entries) {
      result.push(entry.value);
    }
    return result;
  }

  async getPagesByIds(pageIds: string[]): Promise<Page[]> {
    const result: Page[] = [];
    for (const id of pageIds) {
      const page = await this.getPageById(id);
      if (page) {
        result.push(page);
      }
    }
    return result;
  }

  async updatePage(id: string, updates: Partial<Page>): Promise<Page | null> {
    const page = await this.getPageById(id);
    if (!page) return null;
    const updated = { ...page, ...updates };
    await kv.set(["pages", id], updated);
    return updated;
  }

  async deletePage(id: string): Promise<boolean> {
    await kv.delete(["pages", id]);
    return true;
  }

  async duplicatePage(id: string): Promise<Page | null> {
    const originalPage = await this.getPageById(id);
    if (!originalPage) return null;

    const duplicatedPage: Page = {
      ...originalPage,
      id: crypto.randomUUID(),
      title: `${originalPage.title} (Cópia)`
    };

    await this.addPage(duplicatedPage);
    return duplicatedPage;
  }

  // DATA SOURCES
  async addDataSource(dataSource: DataSource) {
    await kv.set(["datasources", dataSource.id], dataSource);
  }

  async getDataSourceById(id: string): Promise<DataSource | null> {
    const res = await kv.get<DataSource>(["datasources", id]);
    return res.value ?? null;
  }

  async getAllDataSources(): Promise<DataSource[]> {
    const entries = kv.list<DataSource>({ prefix: ["datasources"] });
    const result: DataSource[] = [];
    for await (const entry of entries) {
      result.push(entry.value);
    }
    return result;
  }

  async updateDataSource(
    id: string,
    updates: Partial<DataSource>
  ): Promise<DataSource | null> {
    const dataSource = await this.getDataSourceById(id);
    if (!dataSource) return null;
    const updated = { ...dataSource, ...updates };
    await kv.set(["datasources", id], updated);
    return updated;
  }

  async deleteDataSource(id: string): Promise<boolean> {
    await kv.delete(["datasources", id]);
    return true;
  }

  // APP SETTINGS
  async getAppSettings(): Promise<AppSettings | null> {
    const res = await kv.get<AppSettings>(["app_settings"]);
    return res.value ?? null;
  }

  async updateAppSettings(
    updates: Partial<AppSettings>
  ): Promise<AppSettings | null> {
    const settings = await this.getAppSettings();
    const updated = settings
      ? { ...settings, ...updates }
      : (updates as AppSettings);
    await kv.set(["app_settings"], updated);
    return updated;
  }
}

export const db = new DataVisualizationDatabase();
