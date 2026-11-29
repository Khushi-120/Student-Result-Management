/* ==================================
   RESULTBOOK - JAVASCRIPT
================================== */

// Get HTML elements
const studentForm = document.getElementById("studentForm");
const studentTableBody = document.getElementById("studentTableBody");

const searchInput = document.getElementById("searchInput");
const filterClass = document.getElementById("filterClass");
const filterStatus = document.getElementById("filterStatus");

let students = JSON.parse(localStorage.getItem("resultbookStudents")) || [];


// SAMPLE STUDENT DATA

const demoStudents = [
    {
        id: 1,
        name: "Aarav Sharma",
        roll: "101",
        studentClass: "B.Tech CSE - 3rd Year",
        email: "aarav@example.com",
        marks: [92, 88, 95, 89, 94]
    },
    {
        id: 2,
        name: "Ananya Verma",
        roll: "102",
        studentClass: "B.Tech CSE - 3rd Year",
        email: "ananya@example.com",
        marks: [85, 91, 88, 82, 90]
    },
    {
        id: 3,
        name: "Rohan Patel",
        roll: "103",
        studentClass: "B.Tech CSE - 3rd Year",
        email: "rohan@example.com",
        marks: [45, 52, 48, 55, 50]
    },
    {
        id: 4,
        name: "Priya Singh",
        roll: "104",
        studentClass: "B.Tech CSE - 3rd Year",
        email: "priya@example.com",
        marks: [96, 94, 98, 92, 97]
    },
    {
        id: 5,
        name: "Kabir Jain",
        roll: "105",
        studentClass: "B.Tech CSE - 3rd Year",
        email: "kabir@example.com",
        marks: [72, 75, 68, 80, 77]
    },
    {
        id: 6,
        name: "Meera Gupta",
        roll: "106",
        studentClass: "B.Tech CSE - 3rd Year",
        email: "meera@example.com",
        marks: [88, 90, 85, 91, 87]
    },
    {
        id: 7,
        name: "Arjun Mehta",
        roll: "107",
        studentClass: "B.Tech CSE - 3rd Year",
        email: "arjun@example.com",
        marks: [38, 42, 35, 48, 40]
    },
    {
        id: 8,
        name: "Ishita Rao",
        roll: "108",
        studentClass: "B.Tech CSE - 3rd Year",
        email: "ishita@example.com",
        marks: [81, 86, 84, 88, 90]
    }
];


// INITIALIZE SAMPLE DATA

if (students.length === 0) {
    students = demoStudents;
    saveData();
}


// CALCULATE RESULT

function calculateResult(student) {

    const total = student.marks.reduce((sum, mark) => sum + mark, 0);

    const percentage = total / student.marks.length;

    const passed = student.marks.every(mark => mark >= 35);

    let grade;

    if (!passed) {
        grade = "F";
    } else if (percentage >= 90) {
        grade = "A+";
    } else if (percentage >= 80) {
        grade = "A";
    } else if (percentage >= 70) {
        grade = "B";
    } else if (percentage >= 60) {
        grade = "C";
    } else if (percentage >= 50) {
        grade = "D";
    } else {
        grade = "E";
    }

    return {
        total,
        percentage: percentage.toFixed(2),
        grade,
        status: passed ? "Pass" : "Fail"
    };
}


// SAVE DATA TO LOCAL STORAGE

function saveData() {

    localStorage.setItem(
        "resultbookStudents",
        JSON.stringify(students)
    );

}


// RENDER STUDENT TABLE

function renderStudents() {

    const searchValue = searchInput.value.toLowerCase();

    const selectedClass = filterClass.value;

    const selectedStatus = filterStatus.value;

    let filteredStudents = students.filter(student => {

        const result = calculateResult(student);

        const matchesSearch =
            student.name.toLowerCase().includes(searchValue) ||
            student.roll.toLowerCase().includes(searchValue);

        const matchesClass =
            selectedClass === "" ||
            student.studentClass === selectedClass;

        const matchesStatus =
            selectedStatus === "" ||
            result.status === selectedStatus;

        return matchesSearch && matchesClass && matchesStatus;

    });


    studentTableBody.innerHTML = "";


    if (filteredStudents.length === 0) {

        studentTableBody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-row">
                    No student records found.
                </td>
            </tr>
        `;

    }


    filteredStudents.forEach(student => {

        const result = calculateResult(student);

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>
                <span class="student-name">${escapeHTML(student.name)}</span>
                <span class="student-email">${escapeHTML(student.email || "No email")}</span>
            </td>

            <td>${escapeHTML(student.roll)}</td>

            <td>${escapeHTML(student.studentClass)}</td>

            <td>${result.total}/500</td>

            <td><strong>${result.percentage}%</strong></td>

            <td><span class="grade">${result.grade}</span></td>

            <td>
                <span class="status ${result.status.toLowerCase()}">
                    ${result.status}
                </span>
            </td>

            <td>
                <button class="action-btn edit-btn"
                    onclick="editStudent(${student.id})"
                    title="Edit">✎</button>

                <button class="action-btn delete-btn"
                    onclick="deleteStudent(${student.id})"
                    title="Delete">✕</button>
            </td>
        `;

        studentTableBody.appendChild(row);

    });


    document.getElementById("recordCount").textContent =
        `Showing ${filteredStudents.length} of ${students.length} records`;

}


// ESCAPE USER INPUT BEFORE DISPLAYING IT

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);

}


// UPDATE DASHBOARD

function updateDashboard() {

    const totalStudents = students.length;

    let passed = 0;
    let failed = 0;
    let totalPercentage = 0;

    let topper = null;
    let highestPercentage = -1;

    students.forEach(student => {

        const result = calculateResult(student);

        totalPercentage += Number(result.percentage);

        if (result.status === "Pass") {
            passed++;
        } else {
            failed++;
        }

        if (Number(result.percentage) > highestPercentage) {

            highestPercentage = Number(result.percentage);

            topper = {
                ...student,
                result
            };

        }

    });


    const average = totalStudents > 0
        ? (totalPercentage / totalStudents).toFixed(1)
        : 0;

    const passRate = totalStudents > 0
        ? ((passed / totalStudents) * 100).toFixed(1)
        : 0;


    document.getElementById("totalStudents").textContent = totalStudents;

    document.getElementById("passedStudents").textContent = passed;

    document.getElementById("failedStudents").textContent = failed;

    document.getElementById("averageMarks").textContent = average + "%";

    document.getElementById("passRate").textContent = passRate + "%";


    if (topper) {

        document.getElementById("topperName").textContent = topper.name;

        document.getElementById("topperDetails").textContent =
            `Roll No. ${topper.roll} · ${topper.studentClass}`;

        document.getElementById("topperPercentage").textContent =
            topper.result.percentage + "%";

    } else {

        document.getElementById("topperName").textContent = "Not available";

        document.getElementById("topperDetails").textContent =
            "Add student results to see topper";

        document.getElementById("topperPercentage").textContent = "--";

    }

}

function validateStudentInputs() {

    const name = document.getElementById("name").value.trim();
    const roll = document.getElementById("roll").value.trim();

    const marks = [
        "subject1",
        "subject2",
        "subject3",
        "subject4",
        "subject5"
    ];

    // Validate student name
    if (!/^[A-Za-z][A-Za-z .'-]*$/.test(name)) {
        alert("Please enter a valid student name. Numbers are not allowed.");
        return false;
    }

    // Validate roll number
    if (!/^[0-9]+$/.test(roll)) {
        alert("Roll number must contain digits only.");
        return false;
    }

    // Validate subject marks
    for (let i = 0; i < marks.length; i++) {

        const value = document.getElementById(marks[i]).value;
        const mark = Number(value);

        if (value === "" || !Number.isInteger(mark) || mark < 0 || mark > 100) {
            alert("All subject marks must be whole numbers between 0 and 100.");
            return false;
        }
    }

    return true;
}



// ADD OR UPDATE STUDENT

studentForm.addEventListener("submit", function(event) {

    event.preventDefault();
        if (!validateStudentInputs()) {
        return;
    }


    const id = document.getElementById("editId").value;

    const name = document.getElementById("name").value.trim();

    const roll = document.getElementById("roll").value.trim();

    const studentClass = document.getElementById("studentClass").value;

    const email = document.getElementById("email").value.trim();


    const marks = [
        Number(document.getElementById("subject1").value),
        Number(document.getElementById("subject2").value),
        Number(document.getElementById("subject3").value),
        Number(document.getElementById("subject4").value),
        Number(document.getElementById("subject5").value)
    ];


    // Validate marks

    if (marks.some(mark => !Number.isFinite(mark) || mark < 0 || mark > 100)) {

        alert("Please enter valid marks between 0 and 100.");

        return;

    }


    // Check duplicate roll number

    const duplicate = students.find(student =>
        student.roll.toLowerCase() === roll.toLowerCase() &&
        String(student.id) !== id
    );


    if (duplicate) {

        alert("This roll number already exists!");

        return;

    }


    const studentData = {
        id: id ? Number(id) : Date.now(),
        name,
        roll,
        studentClass,
        email,
        marks
    };


    if (id) {

        const index = students.findIndex(student => student.id === Number(id));

        students[index] = studentData;

        alert("Student record updated successfully!");

    } else {

        students.push(studentData);

        alert("Student registered successfully!");

    }


    saveData();

    studentForm.reset();

    document.getElementById("editId").value = "";

    document.getElementById("submitText").textContent = "Save Student →";

    renderAll();

    document.getElementById("students").scrollIntoView({
        behavior: "smooth"
    });

});


// EDIT STUDENT

function editStudent(id) {

    const student = students.find(student => student.id === id);

    if (!student) return;


    document.getElementById("editId").value = student.id;

    document.getElementById("name").value = student.name;

    document.getElementById("roll").value = student.roll;

    document.getElementById("studentClass").value = student.studentClass;

    document.getElementById("email").value = student.email || "";


    document.getElementById("subject1").value = student.marks[0];

    document.getElementById("subject2").value = student.marks[1];

    document.getElementById("subject3").value = student.marks[2];

    document.getElementById("subject4").value = student.marks[3];

    document.getElementById("subject5").value = student.marks[4];


    document.getElementById("submitText").textContent = "Update Student →";


    document.getElementById("registration").scrollIntoView({
        behavior: "smooth"
    });

}


// DELETE STUDENT

function deleteStudent(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this student record?"
    );

    if (!confirmDelete) return;


    students = students.filter(student => student.id !== id);

    saveData();

    renderAll();

    alert("Student record deleted successfully!");

}


// SEARCH AND FILTER

searchInput.addEventListener("input", renderStudents);

filterClass.addEventListener("change", renderStudents);

filterStatus.addEventListener("change", renderStudents);


// RESET FORM

document.getElementById("resetBtn").addEventListener("click", function() {

    document.getElementById("editId").value = "";

    document.getElementById("submitText").textContent = "Save Student →";

});


// DARK MODE

document.getElementById("themeToggle").addEventListener("click", function() {

    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    this.textContent = isDark ? "☀" : "☾";

    localStorage.setItem("resultbookTheme", isDark ? "dark" : "light");

});


// LOAD SAVED THEME

if (localStorage.getItem("resultbookTheme") === "dark") {

    document.body.classList.add("dark");

    document.getElementById("themeToggle").textContent = "☀";

}


// RESULT SUMMARY

function renderResultSummary() {

    const resultSummary = document.getElementById("resultSummary");

    if (students.length === 0) {

        resultSummary.innerHTML = "<p>No student results available yet.</p>";

        return;

    }


    const sortedStudents = [...students].sort((a, b) => {

        return calculateResult(b).total - calculateResult(a).total;

    });


    resultSummary.innerHTML = sortedStudents.map((student, index) => {

        const result = calculateResult(student);

        return `
            <div class="result-item">
                <div>
                    <strong>${index + 1}. ${escapeHTML(student.name)}</strong>
                    <p>${escapeHTML(student.roll)} · ${escapeHTML(student.studentClass)}</p>
                </div>

                <div>
                    <strong>${result.percentage}%</strong>
                    <p>${result.grade} · ${result.status}</p>
                </div>
            </div>
        `;

    }).join("");

}


// REFRESH ALL COMPONENTS

function renderAll() {

    renderStudents();

    updateDashboard();

    renderResultSummary();

}


// INITIAL LOAD

renderAll();