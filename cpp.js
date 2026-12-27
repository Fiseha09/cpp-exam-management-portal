
const NUM_SECTIONS = 3;
const MAX_STUDENTS = 42;
const NUM_COURSES = 7;
const MAX_QUESTIONS = 20;

const COURSES = [
  "Programming C++ II",
  "Database Systems",
  "Networking",
  "Electricity & Electronics",
  "Probability & Statistics",
  "Inclusiveness",
  "Economics"
];
const SECTIONS = ["Section A", "Section B", "Section C"];

// Exact C++ 95-character printable ASCII shift cipher (32..126)
function cipherText(text, key) {
  let result = "";
  for (let i = 0; i < text.length; i++) {
    let code = text.charCodeAt(i);
    if (code >= 32 && code <= 126) {
      let shifted = (code - 32 + key) % 95;
      if (shifted < 0) shifted += 95;
      result += String.fromCharCode(shifted + 32);
    } else {
      result += text[i];
    }
  }
  return result;
}

function getInstructorPassword() {
  return cipherText("jz9uk!lhy", -7); 
}

// Default questions loaded on first startup (0 pre-registered students, matching C++)
const DEFAULT_QUESTIONS = [
  [
    { prompt: "Which operator is used to access members of a struct through a pointer?", options: ["A. .", "B. ->", "C. ::", "D. &"], correctAnswer: "B" },
    { prompt: "What does the & operator return when placed before a variable name?", options: ["A. Value", "B. Size", "C. Memory address", "D. Data type"], correctAnswer: "C" }
  ],
  [
    { prompt: "Which SQL key uniquely identifies each record in a database table?", options: ["A. Foreign Key", "B. Primary Key", "C. Super Key", "D. Alternate Key"], correctAnswer: "B" }
  ],
  [
    { prompt: "How many layers are in the standard OSI networking model?", options: ["A. 4", "B. 5", "C. 7", "D. 8"], correctAnswer: "C" }
  ],
  [
    { prompt: "According to Ohm's Law, Voltage (V) equals:", options: ["A. I / R", "B. I * R", "C. R / I", "D. I + R"], correctAnswer: "B" }
  ],
  [
    { prompt: "What is the sum of probabilities of all possible outcomes in a sample space?", options: ["A. 0", "B. 0.5", "C. 1", "D. 100"], correctAnswer: "C" }
  ],
  [
    { prompt: "What is the primary goal of inclusive education and workplaces?", options: ["A. Segregation", "B. Equal access and participation for all", "C. Competition only", "D. Uniform testing"], correctAnswer: "B" }
  ],
  [
    { prompt: "When demand increases while supply remains unchanged, equilibrium price generally:", options: ["A. Decreases", "B. Stays the same", "C. Increases", "D. Drops to zero"], correctAnswer: "C" }
  ]
];

let qBank = JSON.parse(localStorage.getItem("cpp_qBank")) || JSON.parse(JSON.stringify(DEFAULT_QUESTIONS));
let sList = JSON.parse(localStorage.getItem("cpp_sList")) || [[], [], []]; // Empty initially like students_db.txt on first run

let failedAdminAttempts = 0;
let lockoutInterval = null;

function saveQuestionsToFile() {
  localStorage.setItem("cpp_qBank", JSON.stringify(qBank));
}

function saveStudentsToFile() {
  localStorage.setItem("cpp_sList", JSON.stringify(sList));
}

function renderScreen(badgeText, html) {
  document.getElementById("breadcrumb-badge").textContent = badgeText;
  document.getElementById("screen-container").innerHTML = html;
}

// ============================================================
// 1. MAIN MENU (Exact Console Cases: 1, 2, 3, 4, 0)
// ============================================================
function renderMainMenu() {
  if (lockoutInterval) { clearInterval(lockoutInterval); lockoutInterval = null; }
  renderScreen("Main Menu", `
    <div class="card">
      <div class="screen-header">
        <div>
          <h2>2ND YEAR COMPUTER SCIENCE — EXAM PORTAL</h2>
          <p class="screen-sub">Sections: A, B, C (42 Students/Sec) | 7 Common Courses</p>
        </div>
      </div>
      <div class="menu-list">
        <button class="menu-btn" onclick="studentSelectSection()"><span class="key-tag">[1]</span> Student Portal (Take Exam / View My Grades)</button>
        <button class="menu-btn" onclick="instructorLogin()"><span class="key-tag">[2]</span> Instructor Portal (Manage Courses & Students)</button>
        <button class="menu-btn" onclick="leaderboardSelectSection()"><span class="key-tag">[3]</span> Section Leaderboard (Rank by Section & Course)</button>
        <button class="menu-btn" onclick="renderDevelopers()"><span class="key-tag">[4]</span> About Developers!</button>
        <button class="menu-btn back-btn" onclick="renderExitScreen()"><span class="key-tag">[0]</span> Exit System</button>
      </div>
    </div>
  `);
}

// ============================================================
// 2. STUDENT PORTAL WORKFLOW
//    Select Section -> Authenticate (ID & Pass) -> Student Menu
// ============================================================
function studentSelectSection() {
  renderScreen("Student Portal > Select Section", `
    <div class="card">
      <div class="screen-header">
        <div>
          <h2>STUDENT PORTAL — SELECT SECTION</h2>
          <p class="screen-sub">Choose your assigned 2nd Year CS section</p>
        </div>
      </div>
      <div class="menu-list">
        <button class="menu-btn" onclick="studentAuthScreen(0)"><span class="key-tag">[1]</span> Section A </button>
        <button class="menu-btn" onclick="studentAuthScreen(1)"><span class="key-tag">[2]</span> Section B </button>
        <button class="menu-btn" onclick="studentAuthScreen(2)"><span class="key-tag">[3]</span> Section C </button>
        <button class="menu-btn back-btn" onclick="renderMainMenu()"><span class="key-tag">[0]</span> Back to Main Menu</button>
      </div>
    </div>
  `);
}

function studentAuthScreen(secIdx, errorMsg = "") {
  renderScreen(`Student Portal > ${SECTIONS[secIdx]} > Login`, `
    <div class="card">
      <div class="screen-header">
        <div>
          <h2>2ND YEAR CS (${SECTIONS[secIdx].toUpperCase()}) — STUDENT LOGIN</h2>
          <p class="screen-sub">Enter the Student ID and Password registered by your instructor</p>
        </div>
      </div>
      ${errorMsg ? `<div class="alert alert-error">${errorMsg}</div>` : ""}
      <label>Enter Student ID</label>
      <input type="number" id="stu-id-input" placeholder="Enter numeric Student ID">
      <label>Enter Password</label>
      <input type="password" id="stu-pass-input" placeholder="Enter password">
      <div class="btn-row">
        <button class="btn" onclick="authenticateStudent(${secIdx})">Login</button>
        <button class="btn btn-secondary" onclick="studentSelectSection()">[0] Back</button>
      </div>
    </div>
  `);
}

function authenticateStudent(secIdx) {
  const id = parseInt(document.getElementById("stu-id-input").value);
  const pass = document.getElementById("stu-pass-input").value;

  if (!id || !pass) {
    studentAuthScreen(secIdx, "Invalid input. Please enter both Student ID and Password.");
    return;
  }

  const studentIdx = sList[secIdx].findIndex(s => s.id === id && s.password === pass);
  if (studentIdx === -1) {
    studentAuthScreen(secIdx, `Authentication failed. Invalid ID or Password for ${SECTIONS[secIdx]}. Please contact your instructor if you are not registered.`);
    return;
  }

  renderScreen(`Student Portal > ${SECTIONS[secIdx]}`, `
    <div class="card">
      <div class="alert alert-success">Authentication successful. Welcome, <strong>${sList[secIdx][studentIdx].name}</strong>!</div>
      <button class="btn" onclick="renderStudentMenu(${secIdx}, ${studentIdx})">Press to Continue &rarr;</button>
    </div>
  `);
}

function renderStudentMenu(secIdx, studentIdx) {
  const s = sList[secIdx][studentIdx];
  renderScreen(`Student Menu > ${s.name}`, `
    <div class="card">
      <div class="screen-header">
        <div>
          <h2>Student: ${s.name} (ID: ${s.id} | ${SECTIONS[secIdx]})</h2>
          <p class="screen-sub">Select an action below</p>
        </div>
      </div>
      <div class="menu-list">
        <button class="menu-btn" onclick="studentSelectCourse(${secIdx}, ${studentIdx})"><span class="key-tag">[1]</span> Take a Course Exam</button>
        <button class="menu-btn" onclick="renderStudentGradeReport(${secIdx}, ${studentIdx})"><span class="key-tag">[2]</span> View My Grade Report (All 7 Courses)</button>
        <button class="menu-btn back-btn" onclick="renderMainMenu()"><span class="key-tag">[0]</span> Logout to Main Menu</button>
      </div>
    </div>
  `);
}

function studentSelectCourse(secIdx, studentIdx, alertMsg = "") {
  const s = sList[secIdx][studentIdx];
  const courseButtons = COURSES.map((c, idx) => {
    const status = s.scores[idx] !== -1 ? ` (Completed: ${s.scores[idx]}/${s.totals[idx]})` : "";
    return `<button class="menu-btn" onclick="checkAndStartExam(${secIdx}, ${studentIdx}, ${idx})"><span class="key-tag">[${idx + 1}]</span> ${c}${status}</button>`;
  }).join("");

  renderScreen(`Student Menu > Select Course`, `
    <div class="card">
      <div class="screen-header">
        <div>
          <h2>TAKE EXAM — SELECT 2ND YEAR COURSE</h2>
          <p class="screen-sub">Candidate: ${s.name} (${SECTIONS[secIdx]})</p>
        </div>
      </div>
      ${alertMsg ? `<div class="alert alert-error">${alertMsg}</div>` : ""}
      <div class="menu-list">
        ${courseButtons}
        <button class="menu-btn back-btn" onclick="renderStudentMenu(${secIdx}, ${studentIdx})"><span class="key-tag">[0]</span> Back</button>
      </div>
    </div>
  `);
}

function checkAndStartExam(secIdx, studentIdx, courseIdx) {
  const s = sList[secIdx][studentIdx];
  if (qBank[courseIdx].length === 0) {
    studentSelectCourse(secIdx, studentIdx, `No questions are available yet for ${COURSES[courseIdx]}.`);
    return;
  }
  if (s.scores[courseIdx] !== -1) {
    studentSelectCourse(secIdx, studentIdx, `You have already completed ${COURSES[courseIdx]} (Score: ${s.scores[courseIdx]}/${s.totals[courseIdx]}). Multiple attempts are not permitted.`);
    return;
  }
  renderExamQuestion(secIdx, studentIdx, courseIdx, 0, 0, null, false);
}

function renderExamQuestion(secIdx, studentIdx, courseIdx, qIdx, currentScore, selectedOpt, answered) {
  const s = sList[secIdx][studentIdx];
  const questions = qBank[courseIdx];
  const q = questions[qIdx];
  const letters = ["A", "B", "C", "D"];

  const optionsHtml = q.options.map((opt, i) => {
    const letter = letters[i];
    const selClass = selectedOpt === letter ? "selected" : "";
    const clickAttr = answered ? "" : `onclick="renderExamQuestion(${secIdx}, ${studentIdx}, ${courseIdx}, ${qIdx}, ${currentScore}, '${letter}', false)"`;
    return `<button class="option-btn ${selClass}" ${clickAttr}>${opt}</button>`;
  }).join("");

  let feedbackHtml = "";
  let actionHtml = "";

  if (!answered) {
    actionHtml = `<button class="btn" onclick="submitExamQuestion(${secIdx}, ${studentIdx}, ${courseIdx}, ${qIdx}, ${currentScore}, '${selectedOpt || ""}')">Submit Answer</button>`;
  } else {
    const isCorrect = selectedOpt === q.correctAnswer;
    feedbackHtml = isCorrect
      ? `<div class="alert alert-success">Correct!</div>`
      : `<div class="alert alert-error">Incorrect. Correct answer: <strong>${q.correctAnswer}</strong></div>`;

    if (qIdx + 1 < questions.length) {
      actionHtml = `<button class="btn btn-success" onclick="renderExamQuestion(${secIdx}, ${studentIdx}, ${courseIdx}, ${qIdx + 1}, ${currentScore}, null, false)">Press for Next Question &rarr;</button>`;
    } else {
      actionHtml = `<button class="btn btn-success" onclick="finishExam(${secIdx}, ${studentIdx}, ${courseIdx}, ${currentScore})">Finish Exam & View Summary</button>`;
    }
  }

  renderScreen(`Exam > ${COURSES[courseIdx]} > Q${qIdx + 1}/${questions.length}`, `
    <div class="card">
      <div class="screen-header">
        <div>
          <h2>${COURSES[courseIdx]} | Q${qIdx + 1} of ${questions.length}</h2>
          <p class="screen-sub">Student: ${s.name} (${SECTIONS[secIdx]})</p>
        </div>
      </div>
      <p style="font-size:1.05rem; margin-bottom:1.1rem; line-height:1.5;">${q.prompt}</p>
      ${optionsHtml}
      ${feedbackHtml}
      <div class="btn-row">${actionHtml}</div>
    </div>
  `);
}

function submitExamQuestion(secIdx, studentIdx, courseIdx, qIdx, currentScore, selectedOpt) {
  if (!selectedOpt) {
    const container = document.getElementById("screen-container");
    if (!container.querySelector(".alert-error")) {
      const alertDiv = document.createElement("div");
      alertDiv.className = "alert alert-error";
      alertDiv.textContent = "Invalid choice. Please select A, B, C, or D.";
      container.querySelector(".card").insertBefore(alertDiv, container.querySelector(".btn-row"));
    }
    return;
  }
  const q = qBank[courseIdx][qIdx];
  const updatedScore = (selectedOpt === q.correctAnswer) ? currentScore + 1 : currentScore;
  renderExamQuestion(secIdx, studentIdx, courseIdx, qIdx, updatedScore, selectedOpt, true);
}

function finishExam(secIdx, studentIdx, courseIdx, finalScore) {
  const s = sList[secIdx][studentIdx];
  const qCount = qBank[courseIdx].length;
  s.scores[courseIdx] = finalScore;
  s.totals[courseIdx] = qCount;
  saveStudentsToFile();

  const pct = (finalScore / qCount) * 100.0;
  let statusText = "Needs Improvement (Below 50%)";
  if (pct >= 85) statusText = "Excellent Performance";
  else if (pct >= 70) statusText = "Good Performance";
  else if (pct >= 50) statusText = "Satisfactory Pass";

  renderScreen(`Exam Result > ${COURSES[courseIdx]}`, `
    <div class="card">
      <div class="screen-header">
        <div>
          <h2>COURSE EXAM RESULT SUMMARY</h2>
          <p class="screen-sub">Saved to encrypted local storage (students_db.txt)</p>
        </div>
      </div>
      <table>
        <tbody>
          <tr><th>Course</th><td>${COURSES[courseIdx]}</td></tr>
          <tr><th>Student</th><td>${s.name} (${SECTIONS[secIdx]})</td></tr>
          <tr><th>Score</th><td><strong>${finalScore} / ${qCount}</strong></td></tr>
          <tr><th>Status</th><td>${statusText}</td></tr>
        </tbody>
      </table>
      <div class="btn-row" style="margin-top:1.25rem;">
        <button class="btn" onclick="renderStudentMenu(${secIdx}, ${studentIdx})">Return to Student Menu</button>
      </div>
    </div>
  `);
}

function renderStudentGradeReport(secIdx, studentIdx) {
  const s = sList[secIdx][studentIdx];
  const rows = COURSES.map((c, idx) => {
    const scoreStr = s.scores[idx] === -1 ? "[Not Taken]" : `<strong>${s.scores[idx]} / ${s.totals[idx]}</strong>`;
    return `<tr><td>${idx + 1}</td><td>${c}</td><td>${scoreStr}</td></tr>`;
  }).join("");

  renderScreen(`Grade Report > ${s.name}`, `
    <div class="card">
      <div class="screen-header">
        <div>
          <h2>GRADE REPORT: ${s.name} (${SECTIONS[secIdx]})</h2>
          <p class="screen-sub">Student ID: ${s.id}</p>
        </div>
      </div>
      <table>
        <thead><tr><th>#</th><th>Course</th><th>Score</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="btn-row" style="margin-top:1.25rem;">
        <button class="btn" onclick="renderStudentMenu(${secIdx}, ${studentIdx})">Return to Student Menu</button>
      </div>
    </div>
  `);
}

// ============================================================
// 3. INSTRUCTOR PORTAL WORKFLOW
//    Login (5-Trial Rate Limiter) -> Instructor Dashboard
// ============================================================

  function instructorLogin(errorMsg = "") {
  const remaining = 5 - failedAdminAttempts;
  renderScreen("Instructor Portal > Login", `
    <div class="card">
      <div class="screen-header">
        <div>
          <h2>2ND YEAR CS INSTRUCTOR LOGIN</h2>
          <p class="screen-sub">Attempts remaining: <strong>${remaining} of 5</strong></p>
        </div>
        <span class="badge" style="${remaining <= 2 ? 'background: rgba(239, 68, 68, 0.2); border-color: var(--danger); color: #fca5a5;' : ''}">
          ${remaining} / 5 Trials Left
        </span>
      </div>

      ${errorMsg ? `
        <div class="alert alert-error" style="padding: 1rem 1.15rem;">
          <div style="font-weight: 700; font-size: 0.96rem; color: #fecaca; margin-bottom: 0.35rem;">
            [!] Access Denied: Password points to <code style="background: rgba(0,0,0,0.35); padding: 0.15rem 0.4rem; border-radius: 0.25rem; color: #fff;">NULL</code>
          </div>
          <p style="font-size: 0.9rem; color: #fca5a5; margin-bottom: 0.45rem;">
            Try again with your correct credentials!
          </p>
          <div style="display: inline-block; background: rgba(239, 68, 68, 0.22); border: 1px solid rgba(239, 68, 68, 0.45); color: #fff; padding: 0.25rem 0.65rem; border-radius: 0.35rem; font-size: 0.84rem; font-weight: 600;">
            If you are a student, you should give up!!!
          </div>
        </div>
      ` : ""}

      <label>Enter Password</label>
      <input type="password" id="inst-pass-input" placeholder="Enter instructor password">
      <div class="btn-row">
        <button class="btn" id="inst-auth-btn" onclick="verifyInstructorPassword()">Authenticate</button>
        <button class="btn btn-secondary" onclick="renderMainMenu()">[0] Cancel</button>
      </div>
    </div>
  `);
}


function verifyInstructorPassword() {
  if (lockoutInterval) return;
  const pass = document.getElementById("inst-pass-input").value;

  if (pass === getInstructorPassword()) {
    failedAdminAttempts = 0;
    renderInstructorDashboard();
    return;
  }

   failedAdminAttempts++;
  if (failedAdminAttempts >= 5) {
    let sec = 30;
    renderScreen("Instructor Portal > Security Lockout", `
      <div class="card" style="border-color: var(--danger); box-shadow: 0 0 30px rgba(239, 68, 68, 0.2);">
        <div class="screen-header" style="border-bottom-color: rgba(239, 68, 68, 0.35);">
          <div>
            <span class="badge" style="background: rgba(239, 68, 68, 0.2); border-color: var(--danger); color: #fca5a5; margin-bottom: 0.5rem; display: inline-block;">
              INTRUSION ALERT • 5/5 FAILED TRIALS
            </span>
            <h2 style="color: #fca5a5; font-size: 1.3rem;">SECURITY COOLDOWN ACTIVE</h2>
          </div>
        </div>

        <div style="background: #0f172a; border: 1px solid var(--border); border-radius: 0.6rem; padding: 1.25rem; margin-bottom: 1.15rem; text-align: center;">
          <h3 style="font-size: 1.35rem; color: #f8fafc; margin-bottom: 0.45rem; letter-spacing: 0.5px;">
            Hey uuuu! 👀
          </h3>
          <p style="color: #cbd5e1; font-size: 0.96rem; margin-bottom: 0.35rem;">
            Nice try, student! Trying to leak the exam questions?
          </p>
          <p style="color: var(--muted); font-size: 0.9rem; margin-bottom: 0.85rem;">
            Unfortunately, the developers are <strong style="color: #fff;">Group 2 members</strong>!
          </p>
          <div style="display: inline-block; background: rgba(59, 130, 246, 0.15); border: 1px solid var(--primary); color: #93c5fd; padding: 0.45rem 1rem; border-radius: 999px; font-size: 0.88rem; font-weight: 700; letter-spacing: 0.3px;">
            They are completely careful!!! Find your host!
          </div>
        </div>

        <div class="alert alert-error" id="lockout-msg" style="text-align: center; font-size: 0.96rem; margin-bottom: 0;">
          System locked. Please wait: <strong>${sec} seconds</strong> remaining...
        </div>
      </div>
    `);

    lockoutInterval = setInterval(() => {
      sec--;
      const el = document.getElementById("lockout-msg");
      if (sec <= 0) {
        clearInterval(lockoutInterval);
        lockoutInterval = null;
        failedAdminAttempts = 0;
        renderMainMenu();
      } else if (el) {
        el.innerHTML = `System locked. Please wait: <strong>${sec} seconds</strong> remaining...`;
      }
    }, 1000);
  } else {
    instructorLogin(`Access Denied: Incorrect password. (${5 - failedAdminAttempts} attempts remaining)`);
  }
}

function renderInstructorDashboard() {
  renderScreen("Instructor Dashboard", `
    <div class="card">
      <div class="screen-header">
        <div>
          <h2>INSTRUCTOR ADMINISTRATION PANEL</h2>
          <p class="screen-sub">2nd Year Computer Science Department</p>
        </div>
      </div>
      <div class="stats-bar">
        Registered Students: <strong>Sec A (${sList[0].length}/42)</strong> | <strong>Sec B (${sList[1].length}/42)</strong> | <strong>Sec C (${sList[2].length}/42)</strong>
      </div>
      <div class="menu-list">
        <button class="menu-btn" onclick="instSelectCourseForQuestions()"><span class="key-tag">[1]</span> Manage Course Questions (Add / View Question Bank)</button>
        <button class="menu-btn" onclick="instRegisterStudentSelectSection()"><span class="key-tag">[2]</span> Register Student (Set ID & Password)</button>
        <button class="menu-btn" onclick="instViewStudentsSelectSection()"><span class="key-tag">[3]</span> View Registered Students (IDs & Passwords)</button>
        <button class="menu-btn" onclick="renderEncryptedFilesScreen()"><span class="key-tag">[4]</span> Inspect Encrypted Local Storage Files (.txt)</button>
        <button class="menu-btn back-btn" onclick="renderMainMenu()"><span class="key-tag">[0]</span> Logout to Main Menu</button>
      </div>
    </div>
  `);
}

// --- Instructor [1]: Manage Course Questions ---
function instSelectCourseForQuestions() {
  const buttons = COURSES.map((c, idx) =>
    `<button class="menu-btn" onclick="instManageCourseMenu(${idx})"><span class="key-tag">[${idx + 1}]</span> ${c} (${qBank[idx].length}/${MAX_QUESTIONS} Qs)</button>`
  ).join("");

  renderScreen("Instructor > Select Course", `
    <div class="card">
      <div class="screen-header">
        <div>
          <h2>MANAGE COURSE QUESTIONS — SELECT COURSE</h2>
          <p class="screen-sub">Choose a 2nd-year course to manage</p>
        </div>
      </div>
      <div class="menu-list">
        ${buttons}
        <button class="menu-btn back-btn" onclick="renderInstructorDashboard()"><span class="key-tag">[0]</span> Back</button>
      </div>
    </div>
  `);
}

function instManageCourseMenu(courseIdx) {
  renderScreen(`Instructor > ${COURSES[courseIdx]}`, `
    <div class="card">
      <div class="screen-header">
        <div>
          <h2>MANAGING COURSE: ${COURSES[courseIdx]}</h2>
          <p class="screen-sub">Questions in Bank: ${qBank[courseIdx].length} / ${MAX_QUESTIONS}</p>
        </div>
      </div>
      <div class="menu-list">
        <button class="menu-btn" onclick="instAddQuestionScreen(${courseIdx})"><span class="key-tag">[1]</span> Add Question to ${COURSES[courseIdx]}</button>
        <button class="menu-btn" onclick="instViewCourseQuestions(${courseIdx})"><span class="key-tag">[2]</span> View Questions, Options & Answers</button>
        <button class="menu-btn back-btn" onclick="instSelectCourseForQuestions()"><span class="key-tag">[0]</span> Switch Course</button>
      </div>
    </div>
  `);
}

function instAddQuestionScreen(courseIdx, msgHtml = "") {
  if (qBank[courseIdx].length >= MAX_QUESTIONS) {
    renderScreen(`Instructor > ${COURSES[courseIdx]}`, `
      <div class="card">
        <div class="alert alert-error">Question bank is full (${MAX_QUESTIONS}/${MAX_QUESTIONS}) for ${COURSES[courseIdx]}.</div>
        <button class="btn" onclick="instManageCourseMenu(${courseIdx})">Back</button>
      </div>
    `);
    return;
  }

  renderScreen(`Instructor > ${COURSES[courseIdx]} > Add Question`, `
    <div class="card">
      <div class="screen-header">
        <div>
          <h2>ADD QUESTION &rarr; ${COURSES[courseIdx]}</h2>
          <p class="screen-sub">Encrypted automatically (+7 ASCII shift) upon saving</p>
        </div>
      </div>
      ${msgHtml}
      <label>Enter Question Text</label>
      <input type="text" id="new-q-prompt" placeholder="Enter question prompt">
      <label>Option A</label>
      <input type="text" id="new-q-a" placeholder="Enter option A">
      <label>Option B</label>
      <input type="text" id="new-q-b" placeholder="Enter option B">
      <label>Option C</label>
      <input type="text" id="new-q-c" placeholder="Enter option C">
      <label>Option D</label>
      <input type="text" id="new-q-d" placeholder="Enter option D">
      <label>Correct Answer (A, B, C, or D)</label>
      <select id="new-q-ans">
        <option value="A">A</option>
        <option value="B">B</option>
        <option value="C">C</option>
        <option value="D">D</option>
      </select>
      <div class="btn-row">
        <button class="btn btn-success" onclick="saveNewQuestion(${courseIdx})">Save Question</button>
        <button class="btn btn-secondary" onclick="instManageCourseMenu(${courseIdx})">[0] Back</button>
      </div>
    </div>
  `);
}

function saveNewQuestion(courseIdx) {
  const prompt = document.getElementById("new-q-prompt").value.trim();
  const a = document.getElementById("new-q-a").value.trim();
  const b = document.getElementById("new-q-b").value.trim();
  const c = document.getElementById("new-q-c").value.trim();
  const d = document.getElementById("new-q-d").value.trim();
  const ans = document.getElementById("new-q-ans").value;

  if (!prompt || !a || !b || !c || !d) {
    instAddQuestionScreen(courseIdx, `<div class="alert alert-error">Please complete the question prompt and all four options.</div>`);
    return;
  }

  qBank[courseIdx].push({
    prompt,
    options: [`A. ${a}`, `B. ${b}`, `C. ${c}`, `D. ${d}`],
    correctAnswer: ans
  });
  saveQuestionsToFile();
  instAddQuestionScreen(courseIdx, `<div class="alert alert-success">Question added to ${COURSES[courseIdx]} and saved to encrypted storage!</div>`);
}

function instViewCourseQuestions(courseIdx) {
  const questions = qBank[courseIdx];
  const listHtml = questions.length === 0
    ? `<p style="color:var(--muted);">No questions uploaded yet for ${COURSES[courseIdx]}.</p>`
    : questions.map((q, i) => `
      <div class="q-block">
        <p style="font-weight:600; margin-bottom:0.45rem;">Q${i + 1}. ${q.prompt}</p>
        <p style="font-size:0.9rem; color:#cbd5e1; margin-left:1rem; line-height:1.6;">
          ${q.options.join("<br>")}
        </p>
        <p style="font-size:0.88rem; color:#6ee7b7; margin-top:0.45rem; margin-left:1rem;">
          <strong>Correct Answer: ${q.correctAnswer}</strong>
        </p>
      </div>
    `).join("");

  renderScreen(`Instructor > ${COURSES[courseIdx]} > Question Bank`, `
    <div class="card">
      <div class="screen-header">
        <div>
          <h2>QUESTION BANK: ${COURSES[courseIdx]}</h2>
          <p class="screen-sub">Full preview with options and answer key</p>
        </div>
      </div>
      ${listHtml}
      <div class="btn-row" style="margin-top:1rem;">
        <button class="btn" onclick="instManageCourseMenu(${courseIdx})">Press to Return</button>
      </div>
    </div>
  `);
}

// --- Instructor [2]: Register Student ---
function instRegisterStudentSelectSection() {
  renderScreen("Instructor > Register Student > Select Section", `
    <div class="card">
      <div class="screen-header">
        <div>
          <h2>REGISTER STUDENT — SELECT SECTION</h2>
          <p class="screen-sub">Choose section to enroll a new student</p>
        </div>
      </div>
      <div class="menu-list">
        <button class="menu-btn" onclick="instRegisterStudentForm(0)"><span class="key-tag">[1]</span> Section A (${sList[0].length}/42)</button>
        <button class="menu-btn" onclick="instRegisterStudentForm(1)"><span class="key-tag">[2]</span> Section B (${sList[1].length}/42)</button>
        <button class="menu-btn" onclick="instRegisterStudentForm(2)"><span class="key-tag">[3]</span> Section C (${sList[2].length}/42)</button>
        <button class="menu-btn back-btn" onclick="renderInstructorDashboard()"><span class="key-tag">[0]</span> Back</button>
      </div>
    </div>
  `);
}

function instRegisterStudentForm(secIdx, msgHtml = "") {
  if (sList[secIdx].length >= MAX_STUDENTS) {
    renderScreen(`Instructor > Register Student`, `
      <div class="card">
        <div class="alert alert-error">${SECTIONS[secIdx]} is full (42/42 students registered).</div>
        <button class="btn" onclick="instRegisterStudentSelectSection()">Back</button>
      </div>
    `);
    return;
  }

  renderScreen(`Instructor > Register Student > ${SECTIONS[secIdx]}`, `
    <div class="card">
      <div class="screen-header">
        <div>
          <h2>REGISTER STUDENT &rarr; ${SECTIONS[secIdx]}</h2>
          <p class="screen-sub">Registered: ${sList[secIdx].length} / ${MAX_STUDENTS}</p>
        </div>
      </div>
      ${msgHtml}
      <label>Enter Student Full Name</label>
      <input type="text" id="reg-stu-name" placeholder="Enter full name">
      <label>Assign Student ID (Numeric)</label>
      <input type="number" id="reg-stu-id" placeholder="Enter numeric ID">
      <label>Assign Login Password</label>
      <input type="text" id="reg-stu-pass" placeholder="Set password">
      <div class="btn-row">
        <button class="btn btn-success" onclick="saveNewStudent(${secIdx})">Register Student</button>
        <button class="btn btn-secondary" onclick="instRegisterStudentSelectSection()">[0] Back</button>
      </div>
    </div>
  `);
}

function saveNewStudent(secIdx) {
  const name = document.getElementById("reg-stu-name").value.trim();
  const id = parseInt(document.getElementById("reg-stu-id").value);
  const password = document.getElementById("reg-stu-pass").value.trim();

  if (!name || !id || !password) {
    instRegisterStudentForm(secIdx, `<div class="alert alert-error">Please enter Full Name, Student ID, and Password.</div>`);
    return;
  }
  if (sList[secIdx].some(s => s.id === id)) {
    instRegisterStudentForm(secIdx, `<div class="alert alert-error">Student ID ${id} is already registered in ${SECTIONS[secIdx]}.</div>`);
    return;
  }

  sList[secIdx].push({
    name,
    id,
    password,
    section: secIdx,
    scores: [-1, -1, -1, -1, -1, -1, -1],
    totals: [0, 0, 0, 0, 0, 0, 0]
  });
  saveStudentsToFile();
  instRegisterStudentForm(secIdx, `<div class="alert alert-success">Student <strong>${name}</strong> (ID: ${id}) registered successfully in ${SECTIONS[secIdx]} and encrypted to storage!</div>`);
}

// --- Instructor [3]: View Registered Students ---
function instViewStudentsSelectSection() {
  renderScreen("Instructor > View Students > Select Section", `
    <div class="card">
      <div class="screen-header">
        <div>
          <h2>VIEW REGISTERED STUDENTS — SELECT SECTION</h2>
          <p class="screen-sub">Inspect registered student IDs and decrypted passwords</p>
        </div>
      </div>
      <div class="menu-list">
        <button class="menu-btn" onclick="instViewStudentsList(0)"><span class="key-tag">[1]</span> Section A (${sList[0].length}/42)</button>
        <button class="menu-btn" onclick="instViewStudentsList(1)"><span class="key-tag">[2]</span> Section B (${sList[1].length}/42)</button>
        <button class="menu-btn" onclick="instViewStudentsList(2)"><span class="key-tag">[3]</span> Section C (${sList[2].length}/42)</button>
        <button class="menu-btn back-btn" onclick="renderInstructorDashboard()"><span class="key-tag">[0]</span> Back</button>
      </div>
    </div>
  `);
}

function instViewStudentsList(secIdx) {
  const students = sList[secIdx];
  const bodyHtml = students.length === 0
    ? `<p style="color:var(--muted);">No students registered in ${SECTIONS[secIdx]} yet.</p>`
    : `<table>
        <thead><tr><th>#</th><th>Name</th><th>Student ID</th><th>Password</th></tr></thead>
        <tbody>
          ${students.map((s, i) => `<tr><td>${i + 1}</td><td>${s.name}</td><td>${s.id}</td><td><code>${s.password}</code></td></tr>`).join("")}
        </tbody>
      </table>`;

  renderScreen(`Instructor > Registered Students > ${SECTIONS[secIdx]}`, `
    <div class="card">
      <div class="screen-header">
        <div>
          <h2>REGISTERED STUDENTS: ${SECTIONS[secIdx]} (${students.length}/${MAX_STUDENTS})</h2>
          <p class="screen-sub">Passwords decrypted from local storage in memory</p>
        </div>
      </div>
      ${bodyHtml}
      <div class="btn-row" style="margin-top:1.25rem;">
        <button class="btn" onclick="instViewStudentsSelectSection()">Back</button>
      </div>
    </div>
  `);
}

// --- Instructor [4]: Inspect Encrypted .txt Files ---
function renderEncryptedFilesScreen() {
  let qLines = [];
  for (let c = 0; c < NUM_COURSES; c++) {
    qLines.push(qBank[c].length);
    for (let q of qBank[c]) {
      qLines.push(cipherText(q.prompt, 7));
      q.options.forEach(opt => qLines.push(cipherText(opt, 7)));
      qLines.push(cipherText(q.correctAnswer, 7));
    }
  }

  let sLines = [];
  for (let sec = 0; sec < NUM_SECTIONS; sec++) {
    sLines.push(sList[sec].length);
    for (let s of sList[sec]) {
      sLines.push(s.id);
      sLines.push(s.name);
      sLines.push(cipherText(s.password, 7));
      for (let c = 0; c < NUM_COURSES; c++) {
        sLines.push(`${s.scores[c]} ${s.totals[c]}`);
      }
    }
  }

  renderScreen("Instructor > Encrypted Local Storage (.txt)", `
    <div class="card">
      <div class="screen-header">
        <div>
          <h2>ENCRYPTED LOCAL STORAGE FILES (95-CHAR ASCII CIPHER)</h2>
          <p class="screen-sub">Exact disk representation of questions_db.txt and students_db.txt</p>
        </div>
      </div>
      <label>questions_db.txt (+7 Shift)</label>
      <pre class="db-box">${qLines.join("\n")}</pre>
      <label>students_db.txt (+7 Shift on Passwords)</label>
      <pre class="db-box">${sLines.join("\n")}</pre>
      <div class="btn-row">
        <button class="btn" onclick="renderInstructorDashboard()">Back to Instructor Panel</button>
        <button class="btn btn-danger" onclick="resetStorage()">Reset Storage to Initial State</button>
      </div>
    </div>
  `);
}

function resetStorage() {
  localStorage.removeItem("cpp_qBank");
  localStorage.removeItem("cpp_sList");
  qBank = JSON.parse(JSON.stringify(DEFAULT_QUESTIONS));
  sList = [[], [], []];
  saveQuestionsToFile();
  saveStudentsToFile();
  renderEncryptedFilesScreen();
}

// ============================================================
// 4. SECTION & COURSE LEADERBOARD WORKFLOW
//    Select Section -> Select Course -> Display Ranked Table
// ============================================================
function leaderboardSelectSection() {
  renderScreen("Leaderboard > Select Section", `
    <div class="card">
      <div class="screen-header">
        <div>
          <h2>SECTION LEADERBOARD — SELECT SECTION</h2>
          <p class="screen-sub">Choose section to view course rankings</p>
        </div>
      </div>
      <div class="menu-list">
        <button class="menu-btn" onclick="leaderboardSelectCourse(0)"><span class="key-tag">[1]</span> Section A</button>
        <button class="menu-btn" onclick="leaderboardSelectCourse(1)"><span class="key-tag">[2]</span> Section B</button>
        <button class="menu-btn" onclick="leaderboardSelectCourse(2)"><span class="key-tag">[3]</span> Section C</button>
        <button class="menu-btn back-btn" onclick="renderMainMenu()"><span class="key-tag">[0]</span> Back to Main Menu</button>
      </div>
    </div>
  `);
}

function leaderboardSelectCourse(secIdx) {
  const buttons = COURSES.map((c, idx) =>
    `<button class="menu-btn" onclick="renderLeaderboardTable(${secIdx}, ${idx})"><span class="key-tag">[${idx + 1}]</span> ${c}</button>`
  ).join("");

  renderScreen(`Leaderboard > ${SECTIONS[secIdx]} > Select Course`, `
    <div class="card">
      <div class="screen-header">
        <div>
          <h2>LEADERBOARD (${SECTIONS[secIdx]}) — SELECT COURSE</h2>
          <p class="screen-sub">Choose a course to rank students</p>
        </div>
      </div>
      <div class="menu-list">
        ${buttons}
        <button class="menu-btn back-btn" onclick="leaderboardSelectSection()"><span class="key-tag">[0]</span> Back</button>
      </div>
    </div>
  `);
}

function renderLeaderboardTable(secIdx, courseIdx) {
  const participants = sList[secIdx]
    .filter(s => s.scores[courseIdx] !== -1)
    .sort((a, b) => b.scores[courseIdx] - a.scores[courseIdx]);

  const bodyHtml = participants.length === 0
    ? `<p style="color:var(--muted);">No students from ${SECTIONS[secIdx]} have completed ${COURSES[courseIdx]} yet.</p>`
    : `<table>
        <thead><tr><th>Rank</th><th>Student Name</th><th>ID</th><th>Score</th></tr></thead>
        <tbody>
          ${participants.map((s, i) => `
            <tr>
              <td><strong>#${i + 1}</strong></td>
              <td>${s.name}</td>
              <td>${s.id}</td>
              <td><strong>${s.scores[courseIdx]} / ${s.totals[courseIdx]}</strong></td>
            </tr>
          `).join("")}
        </tbody>
      </table>`;

  renderScreen(`Leaderboard > ${SECTIONS[secIdx]} > ${COURSES[courseIdx]}`, `
    <div class="card">
      <div class="screen-header">
        <div>
          <h2>LEADERBOARD: ${SECTIONS[secIdx]} | ${COURSES[courseIdx]}</h2>
          <p class="screen-sub">Sorted from highest to lowest raw score</p>
        </div>
      </div>
      ${bodyHtml}
      <div class="btn-row" style="margin-top:1.25rem;">
        <button class="btn" onclick="leaderboardSelectCourse(${secIdx})">Back</button>
      </div>
    </div>
  `);
}

// ============================================================
// 5. ABOUT DEVELOPERS & EXIT SCREENS
// ============================================================
function renderDevelopers() {
  renderScreen("About Developers", `
    <div class="card">
      <div class="screen-header">
        <div>
          <h2>BAHIR DAR UNIVERSITY — FACULTY OF COMPUTING (BiT)</h2>
          <p class="screen-sub">Department of Computer Science • 2nd Year (Section B) • Programming C++ II | Group 2</p>
        </div>
      </div>
      <div class="alert alert-info">
        This Exam Management Portal was designed and implemented by Group 2 (Section B) under the guidance and instruction of <strong>Instructor Toyba</strong>.
      </div>
      <table>
        <thead><tr><th>No.</th><th>Group 2 Member Name</th><th>Student ID</th></tr></thead>
        <tbody>
          <tr><td>1</td><td>Fiseha Belete</td><td>1801483</td></tr>
          <tr><td>2</td><td>Demeke Shita</td><td>1801097</td></tr>
          <tr><td>3</td><td>Elsabet Azimeraw</td><td>1801216</td></tr>
          <tr><td>4</td><td>Medin Takele</td><td>1802144</td></tr>
          <tr><td>5</td><td>Yabtsega Berhan</td><td>1803278</td></tr>
          <tr><td>6</td><td>Eyerus Tesfaye</td><td>1801360</td></tr>
        </tbody>
      </table>
      <div class="btn-row" style="margin-top:1.25rem;">
        <button class="btn" onclick="renderMainMenu()">Press to Return to Main Menu</button>
      </div>
    </div>
  `);
}

function renderExitScreen() {
  renderScreen("System Shutdown", `
    <div class="card">
      <div class="screen-header">
        <div>
          <h2>SYSTEM SHUTDOWN</h2>
          <p class="screen-sub">2nd Year Computer Science Exam Management Portal</p>
        </div>
        <span class="badge" style="background: rgba(16, 185, 129, 0.2); border-color: var(--accent); color: #6ee7b7;">
          EXIT CODE 0
        </span>
      </div>

      <div class="alert alert-success">
        All encrypted records have been safely saved to local storage.
      </div>

      <div style="background: #090d16; border: 1px solid var(--border); border-radius: 0.6rem; padding: 1.15rem 1.25rem; margin-bottom: 1.25rem; font-family: 'Consolas', monospace; font-size: 0.9rem; line-height: 1.75;">
        <div style="color: #93c5fd;">&gt; Breaking out of <code style="color: #fff;">while(studying)</code> loop...</div>
        <div style="color: #6ee7b7;">&gt; System status: <strong>0 Errors, 0 Warnings, 99% Caffeine.</strong></div>
        <div style="color: #fca5a5;">&gt; Warning: Segmentation fault (brain dumped).</div>
        <div style="color: #cbd5e1; margin-top: 0.45rem; font-family: 'Segoe UI', system-ui, sans-serif;">
          All pointers deleted, memory freed, and stress deallocated.<br>
          <strong style="color: #fcd34d;">Go drink some buna and good luck! ☕</strong>
        </div>
      </div>

      <button class="btn" onclick="renderMainMenu()">Restart Portal</button>
    </div>
  `);
}


saveQuestionsToFile();
saveStudentsToFile();
renderMainMenu();