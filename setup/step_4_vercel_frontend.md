# How to Deploy the Frontend to Vercel

### **Phase 1: Preparation**
1. Ensure your latest frontend code is pushed to a GitHub repository.
2. Make sure you have the Render backend URL from Step 3.

---

### **Phase 2: Vercel Setup**
1. Navigate to [Vercel](https://vercel.com/) and sign in (or sign up using GitHub).
2. Click **Add New...** and select **Project**.
3. Connect your GitHub account and import the repository containing this project.

---

### **Phase 3: Project Configuration**
1. **Project Name**: Give your frontend a name (e.g., `venezuela-scada-dashboard`).
2. **Framework Preset**: Vercel should automatically detect **Vite**. If not, select it manually.
3. **Root Directory**: Click **Edit** and select **`frontend`**.
   - *CRITICAL*: Since the frontend is inside a subfolder, Vercel needs to know the root directory.
4. **Build and Output Settings**: Vercel handles these automatically for Vite:
   - Build Command: `npm run build`
   - Output Directory: `dist`

---

### **Phase 4: Environment Variables**
1. Expand the **Environment Variables** section.
2. Add your backend URL so the frontend knows where to fetch data:
   - Key: `VITE_API_URL` (or whatever variable name your frontend uses for the backend).
   - Value: `https://venezuela-backend.onrender.com` (Use the URL generated in Step 3).

---

### **Phase 5: Deploy**
1. Click the **Deploy** button.
2. Vercel will install dependencies, build the React app, and deploy it.
3. Wait for the "Congratulations!" screen.
4. Click on the preview image or the **Continue to Dashboard** button to find your live frontend URL.
5. Your SCADA Dashboard is now live and talking to your production backend!
