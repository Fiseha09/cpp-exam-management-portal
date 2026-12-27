#include <iostream>
#include <string>
#include <fstream>
#include <cstdlib>

using namespace std;

const int NUM_SECTIONS = 3;   // 0: Sec A, 1: Sec B, 2: Sec C
const int MAX_STUDENTS = 42;  // 42 students per section
const int NUM_COURSES = 7;    // 7 common 2nd-year courses
const int MAX_QUESTIONS = 20; // Max questions per course

// 1. STRUCTURES
struct Question {
    string prompt;
    string options[4];
    char correctAnswer;
};

struct Student {
    string name;
    int id;
    string password;          // Set by instructor during registration
    int section;              // 0 = A, 1 = B, 2 = C
    int scores[NUM_COURSES];  // Score per course (-1 means not taken yet)
    int totals[NUM_COURSES];  // Total questions when taken
};

// Navigation & Helper Functions
void clearScreen();
void pauseScreen();
char toUpperChar(char c);
int getValidChoice(int min, int max);
int selectSection(string roleTitle);
int selectCourse(string roleTitle);
string getSectionLabel(int secIdx);
string getCourseName(int courseIdx);

// Security / Encryption Helpers (So files & code aren't plain readable)
string cipherText(string input, int key);
string getInstructorPassword();

// File Handling (Local Storage) Functions
void saveQuestionsToFile(Question qBank[][MAX_QUESTIONS], int qCounts[]);
void loadQuestionsFromFile(Question qBank[][MAX_QUESTIONS], int qCounts[]);
void saveStudentsToFile(Student sList[][MAX_STUDENTS], int sCounts[]);
void loadStudentsFromFile(Student sList[][MAX_STUDENTS], int sCounts[]);

// Core System Functions (Using Pointers)
void loadDefaultQuestions(Question qBank[][MAX_QUESTIONS], int qCounts[]);
void studentMenu(Question qBank[][MAX_QUESTIONS], int qCounts[], Student sList[][MAX_STUDENTS], int sCounts[]);
Student* authenticateStudent(Student* secStudents, int sCount, int secIdx);
void takeExam(Question* courseQBank, int qCount, Student* s, int courseIdx);
void adminMenu(Question qBank[][MAX_QUESTIONS], int qCounts[], Student sList[][MAX_STUDENTS], int sCounts[], int* failedAttempts);
void registerStudentByInstructor(Student sList[][MAX_STUDENTS], int sCounts[]);
void viewRegisteredStudents(Student sList[][MAX_STUDENTS], int sCounts[]);
void addQuestion(Question* courseQBank, int& qCount, int courseIdx);
void viewCourseQuestions(Question* courseQBank, int qCount, int courseIdx);
void showSectionLeaderboard(Student sList[][MAX_STUDENTS], int sCounts[]);
void developers();

int main() {
    // 2. 2D ARRAYS OF STRUCTURES
    Question questionBank[NUM_COURSES][MAX_QUESTIONS];
    Student studentList[NUM_SECTIONS][MAX_STUDENTS];

    int questionCounts[NUM_COURSES] = {0};
    int studentCounts[NUM_SECTIONS] = {0};
    int failedAdminAttempts = 0;

    // Load encrypted data from local storage files on startup
    loadQuestionsFromFile(questionBank, questionCounts);
    loadStudentsFromFile(studentList, studentCounts);

    // 3. MAIN NAVIGATION LOOP
    while (true) {
        clearScreen();
        cout << "====================================================\n";
        cout << "   2ND YEAR COMPUTER SCIENCE - EXAM PORTAL          \n";
        cout << "   Sections: A, B, C  | 7 Core Courses      \n";
        cout << "====================================================\n";
        cout << "  [1] Student Portal (Login & Take Exam)\n";
        cout << "  [2] Instructor Portal (Register Students & Exams)\n";
        cout << "  [3] Course Leaderboard (Rank by Section & Course)\n";
        cout << "  [4] About Developers (Section B - Group 2)\n";
        cout << "  [0] Exit System\n";
        cout << "----------------------------------------------------\n";

        int choice = getValidChoice(0, 4);

        switch (choice) {
            case 1:
                studentMenu(questionBank, questionCounts, studentList, studentCounts);
                break;
            case 2:
                adminMenu(questionBank, questionCounts, studentList, studentCounts, &failedAdminAttempts);
                break;
            case 3:
                showSectionLeaderboard(studentList, studentCounts);
                break;
            case 4:
                developers();
                break;
            case 0:
                clearScreen();
                cout << "====================================================\n";
                cout << "  Exiting 2nd Year CS Exam Portal...\n";
                cout << "====================================================\n";
                cout << "  Breaking out of while(studying) loop...\n";
                cout << "  System status: 0 Errors, 0 Warnings, 99% Caffeine.\n";
                cout << "  Warning: Segmentation fault (brain dumped).\n";
                cout << "  All pointers deleted, memory freed, and stress\n";
                cout << "  deallocated. Go drink some buna and good luck!\n";
                cout << "====================================================\n";
                return 0;
        }
    }
}

// --- NAVIGATION & LABEL HELPERS ---

void clearScreen() {
    #ifdef _WIN32
        system("cls");
    #else
        system("clear");
    #endif
}

void pauseScreen() {
    cout << "\nPress Enter to continue...";
    cin.ignore(10000, '\n');
    cin.get();
}

char toUpperChar(char c) {
    if (c >= 'a' && c <= 'z') {
        return c - 32;
    }
    return c;
}

int getValidChoice(int min, int max) {
    int choice;
    while (true) {
        cout << "Select an option (" << min << "-" << max << "): ";
        if (cin >> choice && choice >= min && choice <= max) {
            return choice;
        }
        cout << "  >> Invalid input. Enter a number between " << min << " and " << max << ".\n";
        cin.clear();
        cin.ignore(10000, '\n');
    }
}

string getSectionLabel(int secIdx) {
    if (secIdx == 0) return "Section A";
    if (secIdx == 1) return "Section B";
    return "Section C";
}

string getCourseName(int courseIdx) {
    string courses[NUM_COURSES] = {
        "Programming C++ II",
        "Database Systems",
        "Networking",
        "Electricity & Electronics",
        "Probability & Statistics",
        "Inclusiveness",
        "Economics"
    };
    return courses[courseIdx];
}
//1
int selectSection(string roleTitle) {
    clearScreen();
    cout << "====================================================\n";
    cout << "  " << roleTitle << " - SELECT SECTION\n";
    cout << "====================================================\n";
    cout << "  [1] Section A (Max 42 Students)\n";
    cout << "  [2] Section B (Max 42 Students)\n";
    cout << "  [3] Section C (Max 42 Students)\n";
    cout << "  [0] Back\n";
    cout << "----------------------------------------------------\n";
    return getValidChoice(0, 3) - 1;
}

int selectCourse(string roleTitle) {
    clearScreen();
    cout << "====================================================\n";
    cout << "  " << roleTitle << " - SELECT 2ND YEAR COURSE\n";
    cout << "====================================================\n";
    for (int i = 0; i < NUM_COURSES; i++) {
        cout << "  [" << (i + 1) << "] " << getCourseName(i) << "\n";
    }
    cout << "  [0] Back\n";
    cout << "----------------------------------------------------\n";
    return getValidChoice(0, NUM_COURSES) - 1;
}

// --- SECURITY / ENCRYPTION HELPERS ---

// Symmetric Caesar-style shift over printable ASCII (32..126)
// Encrypts with positive key (+7), decrypts with negative key (-7)
string cipherText(string input, int key) {
    string result = input;
    for (size_t i = 0; i < result.length(); i++) {
        unsigned char ch = result[i];
        if (ch >= 32 && ch <= 126) {
            int shifted = (ch - 32 + key) % 95;
            if (shifted < 0) shifted += 95;
            result[i] = char(shifted + 32);
        }
    }
    return result;
}

// Decodes the instructor password at runtime so "cs2ndyear" isn't plain text in source
string getInstructorPassword() {
    string encoded = "jz9uk!lhy"; // "cs2ndyear" shifted by +7
    return cipherText(encoded, -7);
}


// --- FILE HANDLING (ENCRYPTED LOCAL STORAGE) ---

void saveQuestionsToFile(Question qBank[][MAX_QUESTIONS], int qCounts[]) {
    ofstream outFile("questions_db.txt");
    if (!outFile) return;

    const int KEY = 7;
    for (int c = 0; c < NUM_COURSES; c++) {
        outFile << qCounts[c] << "\n";
        for (int q = 0; q < qCounts[c]; q++) {
            outFile << cipherText(qBank[c][q].prompt, KEY) << "\n";
            for (int opt = 0; opt < 4; opt++) {
                outFile << cipherText(qBank[c][q].options[opt], KEY) << "\n";
            }
            string ansStr(1, qBank[c][q].correctAnswer);
            outFile << cipherText(ansStr, KEY) << "\n";
        }
    }
    outFile.close();
}

void loadQuestionsFromFile(Question qBank[][MAX_QUESTIONS], int qCounts[]) {
    ifstream inFile("questions_db.txt");
    if (!inFile) {
        loadDefaultQuestions(qBank, qCounts);
        saveQuestionsToFile(qBank, qCounts);
        return;
    }

    const int KEY = -7;
    for (int c = 0; c < NUM_COURSES; c++) {
        if (!(inFile >> qCounts[c])) break;
        inFile.ignore(10000, '\n');

        for (int q = 0; q < qCounts[c]; q++) {
            string line;
            getline(inFile, line);
            qBank[c][q].prompt = cipherText(line, KEY);

            for (int opt = 0; opt < 4; opt++) {
                getline(inFile, line);
                qBank[c][q].options[opt] = cipherText(line, KEY);
            }

            getline(inFile, line);
            string decryptedAns = cipherText(line, KEY);
            qBank[c][q].correctAnswer = decryptedAns.empty() ? 'A' : decryptedAns[0];
        }
    }
    inFile.close();
}

void saveStudentsToFile(Student sList[][MAX_STUDENTS], int sCounts[]) {
    ofstream outFile("students_db.txt");
    if (!outFile) return;

    const int KEY = 7;
    for (int sec = 0; sec < NUM_SECTIONS; sec++) {
        outFile << sCounts[sec] << "\n";
        for (int i = 0; i < sCounts[sec]; i++) {
            Student* s = &sList[sec][i];
            outFile << s->id << "\n";
            outFile << cipherText(s->password, KEY) << "\n";
            outFile << s->name << "\n";
            for (int c = 0; c < NUM_COURSES; c++) {
                outFile << s->scores[c] << " " << s->totals[c] << "\n";
            }
        }
    }
    outFile.close();
}

void loadStudentsFromFile(Student sList[][MAX_STUDENTS], int sCounts[]) {
    ifstream inFile("students_db.txt");
    if (!inFile) return;

    const int KEY = -7;
    for (int sec = 0; sec < NUM_SECTIONS; sec++) {
        if (!(inFile >> sCounts[sec])) break;
        inFile.ignore(10000, '\n');

        for (int i = 0; i < sCounts[sec]; i++) {
            Student* s = &sList[sec][i];
            s->section = sec;

            inFile >> s->id;
            inFile.ignore(10000, '\n');

            string encPass;
            getline(inFile, encPass);
            s->password = cipherText(encPass, KEY);

            getline(inFile, s->name);

            for (int c = 0; c < NUM_COURSES; c++) {
                inFile >> s->scores[c] >> s->totals[c];
            }
            inFile.ignore(10000, '\n');
        }
    }
    inFile.close();
}

// --- STUDENT PORTAL (AUTHENTICATION ONLY - REGISTERED BY INSTRUCTOR) ---

Student* authenticateStudent(Student* secStudents, int sCount, int secIdx) {
    clearScreen();
    cout << "====================================================\n";
    cout << "  2ND YEAR CS (" << getSectionLabel(secIdx) << ") - STUDENT LOGIN\n";
    cout << "====================================================\n";

    if (sCount == 0) {
        cout << "No students have been registered in " << getSectionLabel(secIdx) << " yet.\n";
        cout << "Please ask your instructor to register your ID & password.\n";
        pauseScreen();
        return NULL;
    }

    int id;
    cout << "Enter Student ID: ";
    while (!(cin >> id)) {
        cout << "  >> Invalid ID. Enter numbers only: ";
        cin.clear();
        cin.ignore(10000, '\n');
    }

    string pass;
    cout << "Enter Password  : ";
    cin >> pass;

    // Search registered students in this section via pointer arithmetic
    for (int i = 0; i < sCount; i++) {
        Student* s = (secStudents + i);
        if (s->id == id) {
            if (s->password == pass) {
                cout << "\n[+] Login successful! Welcome, " << s->name << "!\n";
                pauseScreen();
                return s;
            } else {
                cout << "\n[!] Access Denied: Incorrect student password.\n";
                pauseScreen();
                return NULL;
            }
        }
    }

    cout << "\n[!] Student ID not found in " << getSectionLabel(secIdx) << ".\n";
    cout << "    Only students registered by an instructor can log in.\n";
    pauseScreen();
    return NULL;
}

void studentMenu(Question qBank[][MAX_QUESTIONS], int qCounts[], Student sList[][MAX_STUDENTS], int sCounts[]) {
    int secIdx = selectSection("STUDENT PORTAL");
    if (secIdx == -1) return;

    Student* currentStudent = authenticateStudent(sList[secIdx], sCounts[secIdx], secIdx);
    if (currentStudent == NULL) return;

    while (true) {
        clearScreen();
        cout << "====================================================\n";
        cout << "  Student: " << currentStudent->name << " (ID: " << currentStudent->id
             << " | " << getSectionLabel(secIdx) << ")\n";
        cout << "====================================================\n";
        cout << "  [1] Take a Course Exam\n";
        cout << "  [2] View My Exam Scores (All 7 Courses)\n";
        cout << "  [0] Logout to Main Menu\n";
        cout << "----------------------------------------------------\n";

        int choice = getValidChoice(0, 2);
        if (choice == 0) return;

        if (choice == 1) {
            int courseIdx = selectCourse("TAKE EXAM");
            if (courseIdx == -1) continue;

            if (qCounts[courseIdx] == 0) {
                cout << "\n[404] No questions available yet for " << getCourseName(courseIdx) << ".\n";
                pauseScreen();
                continue;
            }
            if (currentStudent->scores[courseIdx] != -1) {
                cout << "\n[!] You already completed " << getCourseName(courseIdx)
                     << " (Score: " << currentStudent->scores[courseIdx] << "/" << currentStudent->totals[courseIdx]
                     << "). Re-takes are not allowed!\n";
                pauseScreen();
                continue;
            }

            takeExam(qBank[courseIdx], qCounts[courseIdx], currentStudent, courseIdx);
            saveStudentsToFile(sList, sCounts);
            pauseScreen();
        }
        else if (choice == 2) {
            clearScreen();
            cout << "====================================================\n";
            cout << "  COURSE SCORE SHEET: " << currentStudent->name << " (" << getSectionLabel(secIdx) << ")\n";
            cout << "====================================================\n";
            for (int c = 0; c < NUM_COURSES; c++) {
                cout << "  " << (c + 1) << ". " << getCourseName(c) << ": ";
                if (currentStudent->scores[c] == -1) {
                    cout << "[Not Taken]\n";
                } else {
                    cout << currentStudent->scores[c] << "/" << currentStudent->totals[c] << "\n";
                }
            }
            cout << "====================================================\n";
            pauseScreen();
        }
    }
}

void takeExam(Question* courseQBank, int qCount, Student* s, int courseIdx) {
    int score = 0;
    char answer;

    for (int i = 0; i < qCount; i++) {
        clearScreen();
        cout << "====================================================\n";
        cout << "  " << getCourseName(courseIdx) << " | Question " << (i + 1) << " of " << qCount << "\n";
        cout << "  Student: " << s->name << " (" << getSectionLabel(s->section) << ")\n";
        cout << "====================================================\n\n";

        Question* q = (courseQBank + i);
        cout << q->prompt << "\n\n";
        for (int j = 0; j < 4; j++) {
            cout << "   " << q->options[j] << "\n";
        }

        cout << "\n----------------------------------------------------\n";
        while (true) {
            cout << "Your Answer (A, B, C, or D): ";
            cin >> answer;
            answer = toUpperChar(answer);
            if (answer == 'A' || answer == 'B' || answer == 'C' || answer == 'D') break;
            cout << "  >> Invalid choice. Enter A, B, C, or D.\n";
        }

        if (answer == q->correctAnswer) {
            cout << "\n[+] Correct!\n";
            score++;
        } else {
            cout << "\n[X] Incorrect. Correct answer: " << q->correctAnswer << "\n";
        }

        cout << "\nPress Enter for next question...";
        cin.ignore(10000, '\n');
        cin.get();
    }

    s->scores[courseIdx] = score;
    s->totals[courseIdx] = qCount;

    double pct = (double(score) / qCount) * 100.0;

    clearScreen();
    cout << "====================================================\n";
    cout << "            COURSE EXAM RESULT SUMMARY              \n";
    cout << "====================================================\n";
    cout << "  Course  : " << getCourseName(courseIdx) << "\n";
    cout << "  Student : " << s->name << " (" << getSectionLabel(s->section) << ")\n";
    cout << "  Score   : " << score << " / " << qCount << "\n";
    cout << "----------------------------------------------------\n";

    if (pct >= 85.0) {
        cout << "  Verdict : Outstanding! Your "<<getCourseName(courseIdx)<<" Instructor would be proud!\n";
    } else if (pct >= 50.0) {
        cout << "  Verdict : Good job! You passed this course exam.\n";
    } else {
        cout << "  Verdict : Segmentation fault! Grab more buna and study!\n";
    }
    cout << "====================================================\n";
}

// --- INSTRUCTOR PORTAL ---

void registerStudentByInstructor(Student sList[][MAX_STUDENTS], int sCounts[]) {
    int secIdx = selectSection("REGISTER STUDENT");
    if (secIdx == -1) return;

    clearScreen();
    cout << "====================================================\n";
    cout << "  REGISTER NEW STUDENT -> " << getSectionLabel(secIdx) << "\n";
    cout << "====================================================\n";

    if (sCounts[secIdx] >= MAX_STUDENTS) {
        cout << "[!] " << getSectionLabel(secIdx) << " is full (42/42 students registered).\n";
        pauseScreen();
        return;
    }

    int id;
    cout << "Enter Student ID: ";
    while (!(cin >> id)) {
        cout << "  >> Invalid ID. Enter numbers only: ";
        cin.clear();
        cin.ignore(10000, '\n');
    }

    // Check duplicate ID across all sections
    for (int sec = 0; sec < NUM_SECTIONS; sec++) {
        for (int i = 0; i < sCounts[sec]; i++) {
            if (sList[sec][i].id == id) {
                cout << "\n[!] Student ID " << id << " is already registered in "
                     << getSectionLabel(sec) << " (" << sList[sec][i].name << ").\n";
                pauseScreen();
                return;
            }
        }
    }

    Student* newStudent = &sList[secIdx][sCounts[secIdx]];
    newStudent->id = id;
    newStudent->section = secIdx;

    cin.ignore(10000, '\n');
    cout << "Enter Student Full Name: ";
    getline(cin, newStudent->name);

    cout << "Assign Student Password: ";
    getline(cin, newStudent->password);

    for (int c = 0; c < NUM_COURSES; c++) {
        newStudent->scores[c] = -1;
        newStudent->totals[c] = 0;
    }

    sCounts[secIdx]++;
    saveStudentsToFile(sList, sCounts);

    cout << "\n[+] Student registered & encrypted in local storage!\n";
    cout << "    Section: " << getSectionLabel(secIdx)
         << " | Name: " << newStudent->name << " | ID: " << newStudent->id << "\n";
    pauseScreen();
}

void viewRegisteredStudents(Student sList[][MAX_STUDENTS], int sCounts[]) {
    while (true) {
        int secIdx = selectSection("VIEW REGISTERED STUDENTS");
        if (secIdx == -1) return;

        clearScreen();
        cout << "====================================================\n";
        cout << "  REGISTERED ROSTER: " << getSectionLabel(secIdx)
             << " (" << sCounts[secIdx] << "/" << MAX_STUDENTS << ")\n";
        cout << "====================================================\n";

        int count = sCounts[secIdx];
        if (count == 0) {
            cout << "No students registered in " << getSectionLabel(secIdx) << " yet.\n";
        } else {
            Student* secStudents = sList[secIdx];
            for (int i = 0; i < count; i++) {
                Student* s = (secStudents + i);
                cout << "  [" << (i + 1) << "] Name: " << s->name
                     << " | ID: " << s->id
                     << " | Password: " << s->password << "\n";
            }
        }
        cout << "====================================================\n";
        pauseScreen();
    }
}

void adminMenu(Question qBank[][MAX_QUESTIONS], int qCounts[], Student sList[][MAX_STUDENTS], int sCounts[], int* failedAttempts) {
    const int MAX_ATTEMPTS = 5;
    const int COOLDOWN_STEPS = 30; // 30s for demo (change to 900 for 15 mins)

    while (*failedAttempts < MAX_ATTEMPTS) {
        clearScreen();
        cout << "====================================================\n";
        cout << "          2ND YEAR CS INSTRUCTOR LOGIN              \n";
        cout << "====================================================\n";
        cout << "  Attempts remaining: " << (MAX_ATTEMPTS - *failedAttempts) << " of " << MAX_ATTEMPTS << "\n";
        cout << "----------------------------------------------------\n";
        cout << "Enter Password (or '0' to cancel): ";

        string password;
        cin >> password;

        if (password == "0") return;

        if (password == getInstructorPassword()) {
            *failedAttempts = 0;
            break;
        } else {
            (*failedAttempts)++;
            cout << "\n[!] Access Denied: Password points to NULL.\n";
            cout << "    Try again with your correct credentials!\n";
            cout << "    If you are a student, you should give up!!!\n";

            if (*failedAttempts >= MAX_ATTEMPTS) {
                cout << "\n[LOCKED] Too many failed trials! Security cooldown active...\n\n";
                cout << "  Hey uuuu!\n";
                cout << "  Nice try, student! Trying to leak the exam questions?\n";
                cout << "  Unfortunately the developers are Group 2 members!\n";
                cout << "  They are completely careful!!! Find your host!\n\n";

                for (int sec = COOLDOWN_STEPS; sec > 0; sec--) {
                    cout << "\r  System locked. Please wait: " << sec << " seconds remaining...   " << flush;
                    for (long long delay = 0; delay < 350000000; delay++) {
                        // Busy-wait delay loop
                    }
                }

                *failedAttempts = 0;
                cout << "\n\n[+] Cooldown complete. Returning to Main Menu.\n";
                pauseScreen();
                return;
            }
            pauseScreen();
        }
    }

    while (true) {
        clearScreen();
        cout << "====================================================\n";
        cout << "          2ND YEAR CS INSTRUCTOR DASHBOARD          \n";
        cout << "====================================================\n";
        cout << "  Registered Students: Sec A (" << sCounts[0] << ") | Sec B ("
             << sCounts[1] << ") | Sec C (" << sCounts[2] << ")\n";
        cout << "----------------------------------------------------\n";
        cout << "  [1] Register a New Student (ID & Password)\n";
        cout << "  [2] View Registered Students (IDs & Passwords)\n";
        cout << "  [3] Manage Course Question Bank (Add / View)\n";
        cout << "  [0] Logout to Main Menu\n";
        cout << "----------------------------------------------------\n";

        int topChoice = getValidChoice(0, 3);
        if (topChoice == 0) return;

        if (topChoice == 1) {
            registerStudentByInstructor(sList, sCounts);
        }
        else if (topChoice == 2) {
            viewRegisteredStudents(sList, sCounts);
        }
        else if (topChoice == 3) {
            int courseIdx = selectCourse("MANAGE QUESTION BANK");
            if (courseIdx == -1) continue;

            while (true) {
                clearScreen();
                cout << "====================================================\n";
                cout << "  MANAGING COURSE: " << getCourseName(courseIdx) << "\n";
                cout << "====================================================\n";
                cout << "  Questions in Bank : " << qCounts[courseIdx] << " / " << MAX_QUESTIONS << "\n";
                cout << "----------------------------------------------------\n";
                cout << "  [1] Add Question to " << getCourseName(courseIdx) << "\n";
                cout << "  [2] View Questions, Options & Answers\n";
                cout << "  [0] Back to Instructor Dashboard\n";
                cout << "----------------------------------------------------\n";

                int choice = getValidChoice(0, 2);
                if (choice == 0) break;
                else if (choice == 1) {
                    addQuestion(qBank[courseIdx], qCounts[courseIdx], courseIdx);
                    saveQuestionsToFile(qBank, qCounts);
                }
                else if (choice == 2) {
                    viewCourseQuestions(qBank[courseIdx], qCounts[courseIdx], courseIdx);
                }
            }
        }
    }
}

void addQuestion(Question* courseQBank, int& qCount, int courseIdx) {
    clearScreen();
    if (qCount >= MAX_QUESTIONS) {
        cout << "Question bank is full for " << getCourseName(courseIdx) << "!\n";
        pauseScreen();
        return;
    }

    cout << "====================================================\n";
    cout << "  ADD QUESTION -> " << getCourseName(courseIdx) << "\n";
    cout << "====================================================\n";

    Question* newQ = (courseQBank + qCount);

    cin.ignore(10000, '\n');
    cout << "Enter Question Text:\n> ";
    getline(cin, newQ->prompt);

    cout << "\nEnter the 4 Options:\n";
    for (int i = 0; i < 4; i++) {
        char letter = 'A' + i;
        cout << "  Option " << letter << ": ";
        getline(cin, newQ->options[i]);
        newQ->options[i] = string(1, letter) + ". " + newQ->options[i];
    }

    while (true) {
        cout << "\nCorrect Answer (A, B, C, or D): ";
        cin >> newQ->correctAnswer;
        newQ->correctAnswer = toUpperChar(newQ->correctAnswer);
        if (newQ->correctAnswer >= 'A' && newQ->correctAnswer <= 'D') break;
        cout << "  >> Invalid choice. Enter A, B, C, or D.\n";
    }

    qCount++;
    cout << "\n[+] Question added & encrypted in " << getCourseName(courseIdx) << "!\n";
    pauseScreen();
}

void viewCourseQuestions(Question* courseQBank, int qCount, int courseIdx) {
    clearScreen();
    cout << "====================================================\n";
    cout << "  QUESTION BANK: " << getCourseName(courseIdx) << "\n";
    cout << "====================================================\n";

    if (qCount == 0) {
        cout << "No questions uploaded yet.\n";
    } else {
        for (int i = 0; i < qCount; i++) {
            Question* q = (courseQBank + i);
            cout << "\nQ" << (i + 1) << ". " << q->prompt << "\n";
            for (int j = 0; j < 4; j++) {
                cout << "     " << q->options[j] << "\n";
            }
            cout << "   >> Correct Answer: " << q->correctAnswer << "\n";
            cout << "----------------------------------------------------\n";
        }
    }
    pauseScreen();
}

// --- LEADERBOARD BY SECTION & SPECIFIC COURSE ---

void showSectionLeaderboard(Student sList[][MAX_STUDENTS], int sCounts[]) {
    while (true) {
        int secIdx = selectSection("COURSE LEADERBOARD");
        if (secIdx == -1) return;

        int courseIdx = selectCourse("COURSE LEADERBOARD");
        if (courseIdx == -1) continue;

        clearScreen();
        cout << "====================================================\n";
        cout << "  LEADERBOARD: " << getSectionLabel(secIdx) << " | " << getCourseName(courseIdx) << "\n";
        cout << "====================================================\n";

        int totalInSec = sCounts[secIdx];
        if (totalInSec == 0) {
            cout << "No students registered in " << getSectionLabel(secIdx) << " yet.\n";
            pauseScreen();
            continue;
        }

        // Copy only students who have taken this specific course into a temp array for ranking
        Student takers[MAX_STUDENTS];
        int takerCount = 0;
        for (int i = 0; i < totalInSec; i++) {
            if (sList[secIdx][i].scores[courseIdx] != -1) {
                takers[takerCount] = sList[secIdx][i];
                takerCount++;
            }
        }

        if (takerCount == 0) {
            cout << "No students in " << getSectionLabel(secIdx) << " have taken "
                 << getCourseName(courseIdx) << " yet.\n";
            pauseScreen();
            continue;
        }

        // Bubble sort by raw exam score for this specific course
        for (int i = 0; i < takerCount - 1; i++) {
            for (int j = 0; j < takerCount - i - 1; j++) {
                if (takers[j].scores[courseIdx] < takers[j + 1].scores[courseIdx]) {
                    Student temp = takers[j];
                    takers[j] = takers[j + 1];
                    takers[j + 1] = temp;
                }
            }
        }

        for (int i = 0; i < takerCount; i++) {
            cout << " #" << (i + 1) << " | " << takers[i].name
                 << " (ID: " << takers[i].id << ") -> Score: "
                 << takers[i].scores[courseIdx] << "/" << takers[i].totals[courseIdx];
            if (i == 0) cout << "  <-- [HIGHEST SCORE]";
            cout << "\n";
        }
        cout << "====================================================\n";
        pauseScreen();
    }
}

// --- PRE-LOADED SAMPLE QUESTIONS FOR ALL 7 COURSES ---

void loadDefaultQuestions(Question qBank[][MAX_QUESTIONS], int qCounts[]) {
    // 0: Programming C++ II
    qBank[0][0].prompt = "Which operator is used to access members of a struct through a pointer?";
    qBank[0][0].options[0] = "A. ."; qBank[0][0].options[1] = "B. ->";
    qBank[0][0].options[2] = "C. ::"; qBank[0][0].options[3] = "D. &";
    qBank[0][0].correctAnswer = 'B';

    qBank[0][1].prompt = "What does the & operator return when placed before a variable name?";
    qBank[0][1].options[0] = "A. Value"; qBank[0][1].options[1] = "B. Size";
    qBank[0][1].options[2] = "C. Memory address"; qBank[0][1].options[3] = "D. Data type";
    qBank[0][1].correctAnswer = 'C';
    qCounts[0] = 2;

    // 1: Database Systems
    qBank[1][0].prompt = "Which SQL key uniquely identifies each record in a database table?";
    qBank[1][0].options[0] = "A. Foreign Key"; qBank[1][0].options[1] = "B. Primary Key";
    qBank[1][0].options[2] = "C. Super Key"; qBank[1][0].options[3] = "D. Alternate Key";
    qBank[1][0].correctAnswer = 'B';
    qCounts[1] = 1;

    // 2: Networking
    qBank[2][0].prompt = "How many layers are in the standard OSI networking model?";
    qBank[2][0].options[0] = "A. 4"; qBank[2][0].options[1] = "B. 5";
    qBank[2][0].options[2] = "C. 7"; qBank[2][0].options[3] = "D. 8";
    qBank[2][0].correctAnswer = 'C';
    qCounts[2] = 1;

    // 3: Electricity & Electronics
    qBank[3][0].prompt = "According to Ohm's Law, Voltage (V) equals:";
    qBank[3][0].options[0] = "A. I / R"; qBank[3][0].options[1] = "B. I * R";
    qBank[3][0].options[2] = "C. R / I"; qBank[3][0].options[3] = "D. I + R";
    qBank[3][0].correctAnswer = 'B';
    qCounts[3] = 1;

    // 4: Probability & Statistics
    qBank[4][0].prompt = "What is the sum of probabilities of all possible outcomes in a sample space?";
    qBank[4][0].options[0] = "A. 0"; qBank[4][0].options[1] = "B. 0.5";
    qBank[4][0].options[2] = "C. 1"; qBank[4][0].options[3] = "D. 100";
    qBank[4][0].correctAnswer = 'C';
    qCounts[4] = 1;

    // 5: Inclusiveness
    qBank[5][0].prompt = "What is the primary goal of inclusive education and workplaces?";
    qBank[5][0].options[0] = "A. Segregation"; qBank[5][0].options[1] = "B. Equal access and participation for all";
    qBank[5][0].options[2] = "C. Competition only"; qBank[5][0].options[3] = "D. Uniform testing";
    qBank[5][0].correctAnswer = 'B';
    qCounts[5] = 1;

    // 6: Economics
    qBank[6][0].prompt = "When demand increases while supply remains unchanged, equilibrium price generally:";
    qBank[6][0].options[0] = "A. Decreases"; qBank[6][0].options[1] = "B. Stays the same";
    qBank[6][0].options[2] = "C. Increases"; qBank[6][0].options[3] = "D. Drops to zero";
    qBank[6][0].correctAnswer = 'C';
    qCounts[6] = 1;
}

// --- ABOUT DEVELOPERS ---

void developers() {
    clearScreen();
    cout << "=============================================================================\n";
    cout << "        DEPARTMENT OF COMPUTER SCIENCE - 2ND YEAR (SECTION B)                \n";
    cout << "             COURSE: PROGRAMMING C++ II | GROUP 2 DEVELOPERS                 \n";
    cout << "=============================================================================\n";
    cout << "  Our Story & Appreciation:\n";
    cout << "  We are a dedicated team of six 2nd-year Computer Science students from\n";
    cout << "  Section B. This Exam Management Portal was made possible through the\n";
    cout << "  inspiring teaching, continuous support, and practical guidance of our\n";
    cout << "  instructor, Toyba. Her dedication in the classroom empowered us to turn\n";
    cout << "  core C++ concepts -- structures, arrays, pointers, functions, strings,\n";
    cout << "  loops, conditions, and file systems -- into a working real-world system\n";
    cout << "  built for our batch.\n\n";
    cout << "  Submitted To : Instructor Toyba\n";
    cout << "-----------------------------------------------------------------------------\n";
    cout << "  GROUP 2 MEMBERS                                      STUDENT ID            \n";
    cout << "-----------------------------------------------------------------------------\n";
    cout << "  [1] Fiseha Belete .................................. 1801483\n";
    cout << "  [2] Demeke ......................................... 18000\n";
    cout << "  [3] Medin .......................................... 18000\n";
    cout << "  [4] Elsa ........................................... 18000\n";
    cout << "  [5] Yabtsega ....................................... 18000\n";
    cout << "  [6] Eyerus ......................................... 18000\n";
    cout << "=============================================================================\n";
    pauseScreen();
}
