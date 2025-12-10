# Project Setup Guide

This project consists of three main components:
1.  **Frontend** (React + Vite)
2.  **Node API** (Express + MongoDB)
3.  **Model API** (Python FastAPI)

Follow the instructions below to set up and run each component.

## Prerequisites

-   **Node.js** (v18+ recommended)
-   **Python** (v3.10+ recommended)
-   **MongoDB** (Ensure you have a MongoDB instance running locally or a connection string)

---

## 1. Setup Node API (Backend)

The Node API handles application logic and database interactions.

1.  Navigate to the directory:
    ```bash
    cd backend/node-api
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Configure Environment:
    -   Ensure you have a `.env` file in this directory with necessary variables (e.g., `MONGO_URI`, `PORT`, `JWT_SECRET`).

4.  Run the server:
    ```bash
    npm run dev
    ```
---

## 2. Setup Model API (Python)

The FastAPI service hosting the machine learning model.

1.  Navigate to the directory:
    ```bash
    cd backend/fastapi-model
    ```

2.  Create and activate a virtual environment (recommended):
    ```bash
    python -m venv venv
    source venv/bin/activate  # On Windows: venv\Scripts\activate
    ```

3.  Install dependencies:
    ```bash
    python -m pip install -U pip
    pip install -e .
    ```

4.  Run the server:
    ```bash
    uvicorn app.main:app --reload --port 8000
    ```
    *The API will typically start on http://localhost:8000.*

---

## 3. Setup Frontend

The React user interface.

1.  Navigate to the directory:
    ```bash
    cd frontend
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Run the development server:
    ```bash
    npm run dev
    ```
    *The app will be available at http://localhost:5173.*

---

## Summary of Running the Project

You will need **three terminal windows** open running these commands simultaneously:

-   **Terminal 1 (Node API):** `cd backend/node-api && npm run dev`
-   **Terminal 2 (Model API):** `cd backend/fastapi-model && uvicorn app.main:app --reload`
-   **Terminal 3 (Frontend):** `cd frontend && npm run dev`
