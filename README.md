# 2nd Year Computer Science — Exam Management Portal

![Language](https://img.shields.io/badge/Language-C%2B%2B-00599C?style=for-the-badge&logo=c%2B%2B&logoColor=white)
![Web Demo](https://img.shields.io/badge/Web%20Demo-HTML%20%7C%20CSS%20%7C%20JS-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Institution](https://img.shields.io/badge/Bahir%20Dar%20University-BiT%20Faculty%20of%20Computing-1E3A8A?style=for-the-badge)
![Course](https://img.shields.io/badge/Course-Programming%20C%2B%2B%20II-10B981?style=for-the-badge)

A console-based **Exam Management Portal** built in C++ (with an accompanying interactive HTML/CSS/JavaScript web simulation) designed for **2nd Year Computer Science** students at **Bahir Dar University — Bahir Dar Institute of Technology (BiT)**.

The system models the exact academic structure of our batch, supporting **three sections (Sections A, B, and C — up to 42 students per section)** across **seven common courses**:
1. Programming C++ II
2. Database Systems
3. Networking
4. Electricity & Electronics
5. Probability & Statistics
6. Inclusiveness
7. Economics

---

## Key Features

### Student Portal
* **Section & Credential Authentication:** Students select their assigned section (`A`, `B`, or `C`) and log in using the Student ID and password issued by their instructor.
* **Single-Question Paged Exam Interface:** Delivers one multiple-choice question per screen with case-insensitive input validation (`A`–`D`) and immediate feedback.
* **Retake Protection:** Prevents students from retaking an exam they have already completed.
* **Course-Specific Raw Score Reporting:** Displays individual course scores (`score / total`, e.g., `15/20`) across all 7 courses.

### Instructor / Admin Portal
* **Encoded Password & 5-Attempt Rate Limiter:** Protects instructor privileges using an encoded password (`cipherText("jz9uk!lhy", -7)` $ightarrow$ `cs2ndyear`) and locks out brute-force attempts with a timed security cooldown after 5 consecutive failures.
* **Instructor-Controlled Student Registration:** Allows instructors to register students into Sections A, B, or C with unique Student IDs and passwords.
* **Course Question Bank Management:** Enables instructors to add new questions and inspect existing questions alongside all four options (`A`–`D`) and answer keys.
* **Section Roster Inspection:** Displays registered student names, IDs, and decrypted passwords per section.

### Leaderboard & Encrypted Local Storage (`<fstream>`)
* **Course-Specific Section Leaderboard:** Uses pointer-based Bubble Sort to rank students from highest to lowest raw score for a selected section and course.
* **95-Character Printable ASCII Shift Cipher:** Encrypts questions, options, answer keys, and student passwords (`+7` shift across ASCII `32..126`) before saving to `questions_db.txt` and `students_db.txt`, decrypting them back into memory on startup (`-7` shift).

---

## Repository Contents

| File | Description |
| :--- | :--- |
| `cs_exam_portal-v7.cpp` | Complete C++ console source code implementing structures, 2D arrays, pointers, functions, strings, and `<fstream>` encrypted file storage. |
| `exam_portal.html` | Standalone single-file HTML/CSS/JavaScript web simulation mirroring the exact C++ console workflow. |
| `CS_2nd_Year_Exam_Portal_Report-v5.docx` | Formal academic project documentation and technical implementation report. |
| `CS_2nd_Year_Defense_Quick_Guide.docx` | Concise defense reference sheet covering technical mechanisms and anticipated Q&A. |

---

## How to Compile & Run

### 1. C++ Console Application
Ensure you have a C++ compiler installed (such as **MinGW / g++**, **Dev-C++**, or **Code::Blocks**):

```bash
# Compile the source code
g++ cs_exam_portal-v7.cpp -o exam_portal.exe

# Run the executable (Windows)
.\exam_portal.exe
```

* **Default Instructor Password:** `cs2ndyear`
* **Local Storage Files:** On first run, the program automatically generates `questions_db.txt` (seeded with sample questions for all 7 courses) and `students_db.txt` in the same directory.

### 2. Interactive Web Demo
Simply double-click **`exam_portal.html`** to open it offline in any modern web browser (Chrome, Edge, Firefox).

---

## C++ Concepts Applied

* **Structures (`struct`):** `Question` and `Student` structs encapsulating prompts, option arrays, credentials, and per-course score arrays.
* **1D & 2D Arrays:** `Question questionBank[7][20]` (7 courses $	imes$ 20 questions) and `Student studentList[3][42]` (3 sections $	imes$ 42 students).
* **Pointers:** Passing 1D row slices of 2D arrays as pointers (`Question*`, `Student*`), arrow operator (`->`), pointer arithmetic `*(ptr + i)`, and pointer-based login attempt tracking (`int* failedAttempts`).
* **Functions:** Modularized into single-responsibility functions for authentication, exam delivery, sorting, cipher encryption, and file I/O.
* **File Streams (`<fstream>`):** Persistent storage via `ifstream` and `ofstream` with stream buffer management (`ignore()`).

---

## Developers & Acknowledgment

**Bahir Dar University — Bahir Dar Institute of Technology (BiT)**  
Faculty of Computing • Department of Computer Science • **2nd Year — Section B (Group 2)**  
**Course:** Programming C++ II  
**Submitted To:** Instructor Toyba

| No. | Student Name | Student ID | Section |
| :---: | :--- | :---: | :---: |
| 1 | Fiseha Belete | `1801483` | Section B |
| 2 | Demeke Shita | `1801097` | Section B |
| 3 | Elsabet Azimeraw | `1801216` | Section B |
| 4 | Medin Takele | `1802144` | Section B |
| 5 | Yabtsega Berhan | `1803278` | Section B |
| 6 | Eyerus Tesfaye | `1801360` | Section B |

> *We sincerely thank **Instructor Toyba** for her clear instruction, continuous guidance, and support throughout Programming C++ II.*
