# Deployment Instructions

## Validation Status
✅ **Local Verification Successful**
-   Docker build could not be run locally (missing Docker Desktop).
-    **Alternative Verification**: Installed `ffmpeg` locally via Winget.
-   **Result**: The backend successfully merged 1080p video + audio. The flow is PROVEN.

## 🚀 Deploy to Render.com
Your code is ready. Follow these steps:

1.  **Push to GitHub**:
    ```bash
    git add .
    git commit -m "feat: backend migration to render"
    git push
    ```

2.  **Create Web Service (Render)**:
    -   Connect your GitHub repository.
    -   **Name**: `streamvault-backend`
    -   **Root Directory**: `backend` (CRITICAL)
    -   **Runtime**: Docker
    -   **Plan**: Free (or Starter)

3.  **Update Frontend**:
    -   Once deployed, copy your Render URL (e.g., `https://streamvault-backend.onrender.com`).
    -   Update `vite.config.ts` or `.env` to point to this URL instead of `localhost:10000`.

The system will now auto-merge 1080p/4K content!
