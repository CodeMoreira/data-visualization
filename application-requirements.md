# Application Development Specifications

use the following project repository as reference, there's a lot of pre existing code that can be used as a starting point: https://github.com/CodeMoreira/financeiro

## Technologies to Use:
1. Deno Fresh  
2. Deno KV  
3. A UI library such as Material UI or Ant Design to simplify the UI construction  

## General Description:  
The application allows an admin user to create, edit, and delete data visualization pages. These pages contain customizable charts for data visualization. The admin can grant other users access to specific pages; however, only the admin can create, edit, or delete pages and their contents.

## Requirements:

### 1. Admin User  
- The application should create a default admin user at startup using the username and password specified in the `.env` file.

### 2. Login Page  
- The login form should be centered on the screen.  
- Display the app title fetched from the database (default: "Empresa") below a short text "data visualization."  
- Below the title, provide input fields for username and password followed by a login button.  
- All users must log in to access the app.  
- Non-logged-in users should not be able to access protected pages.

### 3. Admin Dashboard  
As the admin, you will have access to an exclusive dashboard with the following pages:

- **Pages**  
  - Display all data visualization pages as cards showing the title and description.  
  - Each card has a three-dot menu on the top right with actions: edit, delete, and duplicate.  
  - The top-right corner has a "Create New Page" button that opens a modal to define the title and description. After creation, redirect to "Edit Page."  
  - The top-left corner has a search input to filter pages by title.  
  - Note: Pages cannot be created without data sources.

- **Pages/Edit**  
  - Includes a left sidebar where the admin can drag and drop charts, text, aligned boxes, etc., with controls to adjust alignment and spacing.  
  - On the top right, there is a header with buttons to edit the page title and description, save changes, or cancel.  
  - Includes a toggle switch to choose between creating a data visualization or embedding a website link. If a URL is chosen, show an iframe with the specified link.

- **Charts in Pages/Edit**  
  - When adding or clicking a chart, open a modal to select the data source.  
  - After selecting a data source, allow the admin to write a JavaScript script to format the incoming data.  
  - Show the expected output format for the selected chart type.  
  - Include a "Test Script" button to preview the output for confirmation before submitting.

- **Users**  
  - Display a table of all users including their data and passwords.  
  - The last column contains buttons for editing and deleting users.  
  - The top-right button allows adding new users.  
  - The add/edit user modal lets the admin specify username, password, and assign page access with a searchable multiselect.

- **Datasources**  
  - Show a table of all data sources with edit and delete buttons in the last column.  
  - A button in the top right opens a modal to add or edit data sources by specifying title and fetch URL.

- **Settings**  
  - The admin can change the application title, dashboard language, and other relevant settings.

- **Logout Button**  
  - Place the logout button at the bottom of the sidebar navigation.

### 4. Normal User Page  
- Normal users see only the cards for pages they have access to, without the sidebar navigation.  
- Cards show only the title and description, without edit options.  
- Include a search input to filter pages by name.

## Additional Warnings/Constraints:  
1. Do not use `<script>` tags inside components; build the app entirely with Preact.  
2. Use Deno Fresh features properly by placing components and islands in their correct folders.  
3. The app will have *only* a dark mode, with no option to switch themes; colors come from the `ThemeProvider` located at `providers/Theme.tsx`. This provider should facilitate adding a theme switch in the future.  
4. The application will use i18n but will initially support only Portuguese.  
5. The app must be responsive, supporting desktop, tablet, and mobile devices.
