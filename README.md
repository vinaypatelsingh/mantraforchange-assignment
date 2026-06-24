# Mantra4Change — PBL Program Intelligence & Grant Reporting Assistant

Mantra4Change is a full-stack platform designed to bridge the gap between raw field-level data (collected monthly via Google Forms) and executive-level grant reporting, performance dashboards, and AI narrative generation. 

It processes student and school participation records, evaluates performance against specific grant targets, identifies blocks and districts at risk, and leverages Google Gemini to draft grounded, hallucination-free reports for donors and stakeholders.

---

## Key Workflows & Features

1. **Executive KPI Dashboard**: Displays overall metrics (Active Schools, Participation %, Evidence Submission %, and average Student Attendance %) for July, August, and September with month-over-month (MoM) trend deltas.
2. **Deterministic Risk Analysis**: Classifies schools, blocks, and districts into risk levels (On Track, Behind, At Risk, Critical) based on objective performance criteria. A dedicated risk panel identifies schools requiring immediate programmatic intervention.
3. **District & Block Drilldowns**: Compare performance metrics across 5 key districts (Pune, Nashik, Aurangabad, Solapur, Kolhapur) and their respective blocks. Features detailed tables and visual charts showing comparative performance.
4. **Program Review Engine**: Automatically compiles key successes, identifies performance dips, and generates recommended actions for program coordinators based on operational data.
5. **Grant & Donor Alignment**: Maps program metrics directly to specific grant tracks (e.g., *STEM Education Initiative*, *Digital Literacy Program*). Tracks budget utilization, completed milestones, and associated evidence assets.
6. **Traceable AI Report Generator**: Generates professional narratives for monthly reports. The system implements a **Traceability & Grounding Panel** displaying every numerical fact used in the prompt. If the Google Gemini API is unavailable, the application seamlessly switches to a deterministic template-based report.
7. **CSV Import Portal**: Allows administrators to upload new monthly data. The importer cleans and normalizes raw Google Form columns, validating required fields before updating the database.

---

## Technical Architecture & Design

```
                     +---------------------------------------+
                     |         Google Form Export CSV        |
                     +-------------------+-------------------+
                                         |
                                         v
                     +-------------------+-------------------+
                     |           POST /api/import            |
                     +-------------------+-------------------+
                                         | (Clears existing records & imports)
                                         v
                     +-------------------+-------------------+
                     |         MongoDB Collections           |
                     | - schoolresponses                     |
                     | - grants                              |
                     | - evidenceassets                      |
                     +-------------------+-------------------+
                                         |
                                         v
                     +-------------------+-------------------+
                     |        Express API Controllers        |
                     |  (Deterministic calculations & APIs)  |
                     +-------------------+-------------------+
                                         |
                                         v
                     +-------------------+-------------------+
                     |    Client Dashboard (React + Vite)    |
                     |    - Tailwind CSS Dark theme          |
                     |    - Recharts Visualization           |
                     |    - Global filters (Month, Grade)    |
                     +-------------------+-------------------+
```

### Core Stack
- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS v4, Lucide Icons, Recharts
- **Backend**: Node.js, Express, TypeScript, Multer, csv-parse
- **Database**: MongoDB (Mongoose ODM)
- **AI Integration**: Google Gemini API (`@google/generative-ai` SDK)

---

## Database Schema & Calculations

### 1. Database Collections

#### `schoolresponses`
Stores raw performance and participation records per school, subject, and grade:
- `schoolCode` (String, required): Unique identifier for each school.
- `schoolName` (String, required): Full name of the institution.
- `district` (String, required): District boundaries.
- `block` (String, required): Sub-district block.
- `month` (String, required): Reporting month (e.g., July, August, September).
- `grade` (String, required): Class grade level (Grade 6, 7, 8).
- `subject` (String, required): Subject taught (Mathematics, Science, English).
- `enrolledStudents` (Number): Number of registered students.
- `attendedStudents` (Number): Number of attending students.
- `participationStatus` (Boolean): Indicates whether the school participated in PBL this month.
- `evidenceSubmitted` (Boolean): Indicates whether visual evidence was submitted.
- `attendanceRate` (Number): Derived as `(attendedStudents / enrolledStudents) * 100`.
- `participationRate` (Number): Derived as `100` if participating, else `0`.
- `riskStatus` (String): Evaluation status (`On Track` | `Behind` | `At Risk` | `Critical`).

#### `grants`
Manages budget details, goals, and outcomes:
- `grantLabel` (String): Unique identifier/name of the grant.
- `reportingMonth` (String): Month for budget tracking.
- `allocatedBudget` (Number): Total financial support.
- `utilizedBudget` (Number): Cumulative spending.
- `milestonesCompleted` (Number): Number of milestones met.
- `milestonesPending` (Number): Outstanding milestones.
- `outcomes` (Array of Strings): Key achievements.
- `risks` (Array of Strings): Potential program bottlenecks.

#### `evidenceassets`
Links visual or documented evidence to reporting outcomes:
- `grantLabel` (String): Associated grant.
- `reportingMonth` (String): Reporting period.
- `imageName` (String): Filename.
- `imagePath` (String): Server URL or path.
- `mediaType` (String): File MIME type.
- `description` (String): Brief explanation of what the evidence proves.

---

### 2. Operational Logic & Formulas

All metrics are calculated programmatically on the backend (in `server/src/services/kpiService.ts`) to ensure accuracy and prevent AI model hallucinations.

- **Participation %**  
  $$\text{Participation Rate} = \left( \frac{\text{Count of participating records}}{\text{Total records}} \right) \times 100$$
- **Evidence Submission %**  
  $$\text{Evidence Submission Rate} = \left( \frac{\text{Count of evidence-submitted records}}{\text{Total records}} \right) \times 100$$
- **Attendance %**  
  $$\text{Average Attendance Rate} = \left( \frac{\sum \text{Attended Students}}{\sum \text{Enrolled Students}} \right) \times 100$$
- **Month-over-Month Delta (MoM)**  
  $$\text{MoM Delta} = \text{Current Month Metric} - \text{Previous Month Metric}$$

---

### 3. Deterministic Risk Engine
Implemented in `server/src/services/riskEngine.ts`, the risk levels are determined strictly as follows:
- **On Track (Green)**: Score $\ge 75\%$
- **Behind (Yellow)**: $60\% \le \text{Score} < 75\%$
- **At Risk (Orange)**: $35\% \le \text{Score} < 60\%$
- **Critical (Red)**: Score $< 35\%$

The **Overall Risk** for any school or aggregate is calculated using the **worst-case metric** (most conservative classification) across Participation, Evidence, and Attendance rates.

---

## CSV Data Mapping (Google Form Import)

The CSV import service (`server/src/services/csvImportService.ts`) is designed to handle exports directly from Google Forms. It maps verbose questionnaire columns to the MongoDB database schema using the following logic:

| Google Form Column Header | Database Schema Property | Format / Mapping |
|:---|:---|:---|
| `What is your school's synthetic school code?` | `schoolCode` | Trimmed String |
| `What is the name of your school?` | `schoolName` | Trimmed String |
| `What is the name of your district?` | `district` | Trimmed String |
| `Block Details` | `block` | Trimmed String |
| `In which class/classes did you conduct the PBL project?` | `grade` | Trimmed String |
| `Which subject do you teach?` | `subject` | Trimmed String |
| `Was the PBL project conducted in your school this month?` | `participationStatus` | Parsed Boolean (`yes`/`true`/`1` $\rightarrow$ `true`) |
| `Was evidence submitted for the completed PBL project?` | `evidenceSubmitted` | Parsed Boolean (`yes`/`true`/`1` $\rightarrow$ `true`) |
| `Derived: Total enrollment across Classes 6-8` | `enrolledStudents` | Parsed Integer (defaults to `0`) |
| `Derived: Total attendance across PBL Science and Math sessions` | `attendedStudents` | Parsed Integer (defaults to `0`) |

### Importer Edge Cases Handled
1. **Fallback Headers**: If the CSV contains standard short-headers instead of the verbose Google Form headers (e.g. `school_code`, `school_name`, `district`, `block`, `grade`, `subject`, `enrolled_students`, `attended_students`, `participation_status`, `evidence_submitted`), the importer resolves them gracefully.
2. **Month Auto-Detection**: The reporting month is extracted from the CSV file name (e.g., `july_data.csv` maps to `July`). A manual dropdown override is also available on the Import page.
3. **Idempotent Imports**: Importing a CSV for a specific month automatically cleans and deletes existing records for that month to prevent data duplication.

---

## Setup & Running Locally

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [MongoDB](https://www.mongodb.com/) (running locally or a remote MongoDB Atlas URI)

### 1. Setup Backend Server

1. Open a terminal and navigate to the server folder:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create your `.env` configuration file:
   ```bash
   cp .env.example .env
   ```
4. Open the `.env` file and configure your values:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/mantra4change
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
   *(Note: The `GEMINI_API_KEY` is optional. If not provided, the application will fallback to high-quality deterministic report templates.)*

### 2. Seed Database & Generate Sample Data

Run the seeding command inside the `server/` directory:
```bash
npm run seed
```
**What this seed command does:**
- Verifies and creates the `uploads` directory.
- Programmatically generates three sample CSV files (`july.csv`, `august.csv`, `september.csv`) matching the schema.
- Clears the database and runs the CSV import service over those files.
- Seeds the database with standard Grant and Evidence Asset entries.

### 3. Start the Backend Server

Start the server in development mode:
```bash
npm run dev
```
The server will start on [http://localhost:5000](http://localhost:5000). You can verify it is running by hitting [http://localhost:5000/health](http://localhost:5000/health).

---

### 4. Setup Frontend Client

1. Open a second terminal window and navigate to the client folder:
   ```bash
   cd client
   ```
2. Install client dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to the local address (typically [http://localhost:5173](http://localhost:5173)).

---

## API Endpoints

### Data Import
* **`POST /api/import-csv`**  
  Uploads a CSV file. Accepts `multipart/form-data` with a file payload under the `file` field. Optional query parameter `month` overrides filename auto-detection.

### Dashboards & Performance Insights
* **`GET /api/dashboard`**  
  Retrieves aggregated KPIs (Active Schools, Participation %, Evidence Submission %, Attendance %) and MoM trend deltas.
* **`GET /api/dashboard/summary`**  
  Compiles high-level outcomes and qualitative summaries used by the Program Review page.
* **`GET /api/filters`**  
  Returns unique values for filters (districts, blocks, grades, subjects) present in the database.
* **`GET /api/districts`**  
  Aggregates performance and metrics broken down by district.
* **`GET /api/blocks`**  
  Aggregates performance and metrics broken down by block.
* **`GET /api/risks`**  
  Returns risk categorization distribution and a list of high-risk schools requiring attention.
* **`GET /api/actions`**  
  Provides automated recommendations based on block and district performance scores.

### Grant & Donor Tracking
* **`GET /api/grants`**  
  Lists all active grants and budgets.
* **`GET /api/grants/lookup`**  
  Retrieves details of a specific grant matching query parameters `label` and `month`.
* **`GET /api/grants/:id`**  
  Retrieves detail for a single grant using its MongoDB ObjectId.

### AI Report Generation
* **`POST /api/reports/generate`**  
  Generates a narrative report for the selected `month` and optional `grantLabel`. Returns a JSON object containing the report narrative text, a source attribution flag (`ai` or `template`), and the exact object containing the input facts used for verification.

*All endpoints except `/api/import-csv` support query filters: `month`, `district`, `block`, `grade`, and `subject`.*

---

## Engineering Assumptions & Trade-offs
1. **Single-User Scope**: To optimize for rapid piloting, this version has no built-in user authentication or access roles. The database runs on a shared atlas instance or local server instance, accessible directly by the client.
2. **Stateless Operations**: No metrics are cached in the database. Every filter adjustment triggers aggregations on the server, ensuring the visual reports are always in sync with the imported CSV records.
3. **Data Completeness**: It is assumed that schools with a participation record submit attendance numbers. If a record has enrollment but no attendance, the attendance rate is considered 0.
4. **API Resiliency**: The frontend service handles backend failures gracefully by disabling AI-generation trigger buttons, falling back to cached queries (via React Query), and notifying users in case of network discrepancies.
