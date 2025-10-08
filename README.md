# Order Anomaly Detection Dashboard

This project is a React application that detects and displays anomalies in e-commerce orders. It uses a Node.js backend for anomaly detection and a React frontend to display the results.

## Project Setup and Usage

### 1. Environment Variables

Create a `.env` file in the root of the project and add the following environment variables. These are used by the backend server for anomaly detection.

```
REACT_APP_ORDER_TOTAL_THRESHOLD=1000
REACT_APP_HIGH_RISK_COUNTRY_LIST=Nigeria,Vietnam
REACT_APP_FAILED_PAYMENT_ATTEMPTS_THRESHOLD=3
OPENAI_API_KEY=your_openai_api_key_here
```

### 2. Installation

Install the required dependencies for both the frontend and backend by running the following command in the project root:

```bash
npm install
```

### 3. Running the Application

You will need to run the backend server and the frontend application in two separate terminals.

**Terminal 1: Start the Backend Server**

```bash
npm run server
```

This will start the Node.js server on `http://localhost:3001`.

**Terminal 2: Start the Frontend Application**

```bash
npm start
```

This will start the React development server and open the application in your browser at `http://localhost:3000`.

---