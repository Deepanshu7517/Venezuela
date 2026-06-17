# How to Deploy the Production Backend to Render

### **Phase 1: Preparation**
1. Ensure your backend code is pushed to a GitHub repository.
2. Verify that your `package.json` contains a `start` script: `"start": "node src/index.js"`. (We have already added this).

---

### **Phase 2: Render Setup**
1. Navigate to [Render](https://render.com/) and sign in (or sign up using GitHub).
2. Click **New +** and select **Web Service**.
3. Choose **Build and deploy from a Git repository**.
4. Connect your GitHub account and select the repository containing this project.

---

### **Phase 3: Service Configuration**
1. **Name**: Give your service a name (e.g., `venezuela-backend`).
2. **Region**: Choose the region closest to your MongoDB Atlas cluster.
3. **Branch**: `main` (or whichever branch you are using).
4. **Root Directory**: **`backend_production`**
   - *CRITICAL*: You must set this so Render knows where to look for the backend code in your monorepo.
5. **Runtime**: `Node`
6. **Build Command**: `npm install`
7. **Start Command**: `npm start`

---

### **Phase 4: Environment Variables**
1. Scroll down to the **Environment Variables** section.
2. Click **Add Environment Variable**.
3. Add all the variables from your `.env` file. For example:
   - Key: `MONGO_URI` | Value: `(Your MongoDB Atlas URI)`
   - Key: `JWT_SECRET` | Value: `(Your secret string)`
   - Key: `PORT` | Value: `10000` (Render defaults to 10000).

---

### **Phase 5: Deploy**
1. Scroll down and click **Create Web Service**.
2. Render will now build and deploy your application. You can view the logs in the dashboard.
3. Once the deployment is complete, Render will provide a URL (e.g., `https://venezuela-backend.onrender.com`).
4. Keep this URL handy, as you will need it for the frontend's environment variables.
