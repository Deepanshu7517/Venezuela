# How to Install SSMS and Connect it to Express.js

### **Note: Prerequisites Clarification**
* **SSMS (SQL Server Management Studio)** is purely a graphical interface. It does not store data.
* To connect a database to Express.js, the actual database engine—**SQL Server Express**—must be installed first. 

---

### **Phase 1: Install SQL Server Express (The Database)**
1.  Navigate to the official Microsoft SQL Server downloads page.
2.  Download **SQL Server Express**.
3.  Run the installer and select the **Basic** installation type.
4.  Accept the terms and click **Install**.
5.  Wait for the installation to finish. Note the **Instance Name** (usually `SQLEXPRESS`).
6.  Leave the completion window open for the next phase.

---

### **Phase 2: Install SSMS (The GUI)**
1.  Click the **Install SSMS** button on the SQL Server Express completion screen (or download it directly from Microsoft).
2.  Run the downloaded `SSMS-Setup-ENU.exe` file.
3.  Click **Install**.
4.  Restart the computer if prompted by the installer.

---

### **Phase 3: Configure SQL Server for External Connections**
**A. Enable SQL Server Authentication**
1.  Open SSMS and connect to the local server using **Windows Authentication**.
2.  Right-click the server name at the top of the **Object Explorer** and select **Properties**.
3.  Go to the **Security** page.
4.  Change the Server authentication mode to **SQL Server and Windows Authentication mode**.
5.  Click **OK**.

**B. Create a Database and User**
1.  Right-click the **Databases** folder -> **New Database** (e.g., name it `ExpressAppDB`).
2.  Expand the **Security** folder -> Right-click **Logins** -> **New Login**.
3.  Select **SQL Server authentication**.
4.  Enter a Login name (e.g., `node_admin`) and a password. 
5.  Uncheck **Enforce password policy** (for local testing purposes).
6.  Select **User Mapping** in the left pane.
7.  Check the box next to `ExpressAppDB` and check `db_owner` in the role list below.
8.  Click **OK**.

**C. Enable TCP/IP Protocols**
1.  Search Windows for **SQL Server Configuration Manager** and open it.
2.  Expand **SQL Server Network Configuration** -> click **Protocols for SQLEXPRESS**.
3.  Right-click **TCP/IP** and select **Enable**.
4.  Right-click **TCP/IP** again -> **Properties** -> **IP Addresses** tab.
5.  Scroll to the very bottom under **IPAll**.
6.  Clear any value in **TCP Dynamic Ports** and set **TCP Port** to `1433`.
7.  Click **OK**.
8.  Click **SQL Server Services** in the left pane.
9.  Right-click **SQL Server (SQLEXPRESS)** -> **Restart** to apply all changes.

---

### **Phase 4: Connect Express.js to SQL Server**
**A. Project Initialization**
1.  Open a terminal in a new project folder.
2.  Initialize Node.js:
    ```bash
    npm init -y
    ```
3.  Install the necessary packages:
    ```bash
    npm install express mssql dotenv
    ```

**B. Environment Variables**
1.  Create a `.env` file in the root directory.
2.  Add the database credentials:
    ```env
    DB_USER=node_admin
    DB_PASSWORD=your_password
    DB_SERVER=localhost
    DB_NAME=ExpressAppDB
    ```

**C. Server Implementation**
1.  Create an `index.js` file.
2.  Add the boilerplate connection code:
    ```javascript
    const express = require('express');
    const sql = require('mssql');
    require('dotenv').config();

    const app = express();
    const port = 3000;

    // MSSQL Configuration
    const dbConfig = {
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        server: process.env.DB_SERVER,
        database: process.env.DB_NAME,
        options: {
            encrypt: true,
            trustServerCertificate: true // Crucial for local development
        }
    };

    // Test Route
    app.get('/', async (req, res) => {
        try {
            await sql.connect(dbConfig);
            res.send('Successfully connected to SQL Server Express!');
        } catch (err) {
            console.error('Database connection failed:', err);
            res.status(500).send('Database connection error.');
        }
    });

    app.listen(port, () => {
        console.log(`Express server running on http://localhost:${port}`);
    });
    ```
3.  Start the server:
    ```bash
    node index.js
    ```
4.  Navigate to `http://localhost:3000` in a browser to verify the successful connection.