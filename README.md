# FixMyRoom

Maintenance requests for student housing at CampusLiving Berlin.
Requirements Engineering (INCS508), German International University, Winter 2026, Milestone 1.

**Assigned case:** FixMyRoom
**Live prototype:** https://prototype-amber-eta.vercel.app

## What it does

Residents report broken things in their rooms or shared areas. The head caretaker assigns and schedules the work, caretakers record the repair, residents confirm it is fixed, and management sees reports on how fast problems are fixed.

| Feature                          | Requirements     |
| -------------------------------- | ---------------- |
| F1 Reporting a problem           | REQ-1 to REQ-3   |
| F2 Assigning and scheduling work | REQ-4 to REQ-6   |
| F3 Tracking request status       | REQ-7 to REQ-9   |
| F4 Closing requests              | REQ-10 to REQ-12 |
| F5 Management reports            | REQ-13 to REQ-15 |

The full requirements are in [M1/SRS.md](M1/SRS.md).

## Run the prototype

You need Node.js 18 or newer.

```bash
git clone https://github.com/salmasabry167-tech/incs508-ws26-fixmyroom.git
cd incs508-ws26-fixmyroom
git checkout Itr1
cd M1/prototype
npm install
npm run dev
```

Open http://localhost:5173. Press **Guided demo** in the app for a step-by-step tour.
More details: [M1/prototype/README.md](M1/prototype/README.md).

## Repository

```
README.md      this file
AI-USE.md      log of AI use (prototype only)
M1/SRS.md      Software Requirements Specification
M1/prototype/  prototype source code
```

## Team
Team name : Re
| Student ID | Name          | GitHub                                                       |
| ---------- | ------------- | ------------------------------------------------------------ |
| 16001781   | Hagar Osama   | [hagarosama16001781](https://github.com/hagarosama16001781)   |
| 16002140   | Maha Gad      | [MahaGad](https://github.com/MahaGad)                         |
| 16001642   | Salma Sabry   | [salmasabry167-tech](https://github.com/salmasabry167-tech)   |
| 16004309   | Marwan Moataz | [marwanmandour](https://github.com/marwanmandour)             |
| 16008749   | Mariam Hatem  | [mariamhatem949-ui](https://github.com/mariamhatem949-ui)     |
| 16008825   | Mohannd Hany  | [muhanndhany16008825](https://github.com/muhanndhany16008825) |
| 16005606   | Yassin mashaly   | [mashalyy12](https://github.com/mashalyy12)                   |
