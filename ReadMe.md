# Querio

Querio is a document Q&A web app that lets you upload a document, send questions to a local n8n workflow, and view the returned answer in the UI.

## Important note

This project runs with a local Docker-based n8n setup only. The workflows are included in this repository, so you can import them directly into your local n8n instance and use them with the app.

## Features

- Upload a document from the browser
- Send questions to a local n8n workflow
- Display the returned answer in the app
- Ask multiple follow-up questions while the document remains uploaded

## Requirements

- Node.js and npm
- Docker Desktop (for running the local n8n environment)
- A local n8n instance

## Local setup

1. Install frontend dependencies:
   ```bash
   npm install
   ```

2. Start the local development server:
   ```bash
   npm run dev
   ```

3. Import the provided workflow files into your local n8n instance.

4. Start your local Docker-based n8n environment and make sure the imported workflows are active.

5. Open the app in your browser, upload a document, and start asking questions.

## Workflow import

The workflow files for this project are already included in the repository folder. Import them into your local n8n instance to set up the upload and question processing flows.

Once imported, make sure the webhook URLs in the frontend point to your local n8n instance and the corresponding workflow endpoints.

## Notes

- The app expects the upload and question logic to be handled by your local n8n workflows.
- If the local Docker-based n8n environment is not running, the upload and question features will not work correctly.
