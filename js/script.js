/* ==================================
   RESULTBOOK - JAVASCRIPT
================================== */

const studentForm = document.getElementById("studentForm");
const studentTableBody = document.getElementById("studentTableBody");

const searchInput = document.getElementById("searchInput");
const filterClass = document.getElementById("filterClass");
const filterStatus = document.getElementById("filterStatus");

const adminPhotoInput = document.getElementById("adminPhoto");
const adminPhotoPreview = document.getElementById("adminPhotoPreview");
const defaultAdminAvatar = "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";

let students = [];

if (adminPhotoInput && adminPhotoPreview) {
    adminPhotoInput.addEventListener("change", function () {
        const file = this.files[0];
        adminPhotoPreview.src = file ? URL.createObjectURL(file) : defaultAdminAvatar;
    });
}

function calculateResult(student) {
    const total = student.marks.reduce((sum, mark) => sum + mark, 0);

    const percentage = student.marks.length > 0
        ? total / student.marks.length
        : 0;

    const passed = student.marks.length > 0 &&
        student.marks.every(mark => mark >= 35);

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
        const photoThumb = student.photo
            ? `<img src="${escapeHTML(student.photo)}" alt="${escapeHTML(student.name)}" style="width:28px;height:28px;border-radius:50%;object-fit:cover;vertical-align:middle;margin-right:8px;">`
            : "";

        row.innerHTML = `
            <td>
                <div style="display:flex;align-items:center;">
                    ${photoThumb}
                    <div>
                        <span class="student-name">${escapeHTML(student.name)}</span>
                        <span class="student-email">${escapeHTML(student.email || "No email")}</span>
                    </div>
                </div>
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

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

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

    if (!/^[A-Za-z][A-Za-z .'-]*$/.test(name)) {
        alert("Please enter a valid student name. Numbers are not allowed.");
        return false;
    }

    if (!/^[0-9]+$/.test(roll)) {
        alert("Roll number must contain digits only.");
        return false;
    }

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

studentForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!validateStudentInputs()) {
        return;
    }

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

    const editId = document.getElementById("editId").value;

    const duplicate = students.find(student =>
        student.roll.toLowerCase() === roll.toLowerCase() &&
        String(student.id) !== String(editId)
    );

    if (duplicate) {
        alert("This roll number already exists!");
        return;
    }

    const formData = new FormData();
    formData.append("student_id", editId ? Number(editId) : 0);
    formData.append("name", name);
    formData.append("roll", roll);
    formData.append("studentClass", studentClass);
    formData.append("email", email);
    formData.append("marks", JSON.stringify(marks));

    if (adminPhotoInput && adminPhotoInput.files[0]) {
        formData.append("photo", adminPhotoInput.files[0]);
    }

    try {
        const response = await fetch("php/save_student.php", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!data.success) {
            throw new Error(data.message);
        }

        alert(editId ? "Student updated successfully!" : "Student registered successfully!");

        studentForm.reset();
        if (adminPhotoPreview) adminPhotoPreview.src = defaultAdminAvatar;
        document.getElementById("editId").value = "";
        document.getElementById("submitText").textContent = "Save Student →";

        await loadStudents();

        document.getElementById("students").scrollIntoView({
            behavior: "smooth"
        });
    } catch (error) {
        console.error(error);
        alert("Error: " + error.message);
    }
});

function editStudent(id) {
    const student = students.find(student => student.id === id);
    if (!student) return;

    document.getElementById("editId").value = student.id;
    document.getElementById("name").value = student.name;
    document.getElementById("roll").value = student.roll;
    document.getElementById("studentClass").value = student.studentClass;
    document.getElementById("email").value = student.email || "";

    if (adminPhotoPreview) {
        adminPhotoPreview.src = student.photo ? student.photo : defaultAdminAvatar;
    }

    document.getElementById("subject1").value = student.marks[0] ?? "";
    document.getElementById("subject2").value = student.marks[1] ?? "";
    document.getElementById("subject3").value = student.marks[2] ?? "";
    document.getElementById("subject4").value = student.marks[3] ?? "";
    document.getElementById("subject5").value = student.marks[4] ?? "";

    document.getElementById("submitText").textContent = "Update Student →";

    document.getElementById("registration").scrollIntoView({
        behavior: "smooth"
    });
}

async function deleteStudent(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this student record?"
    );
    if (!confirmDelete) return;

    try {
        const response = await fetch("php/delete_student.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                student_id: id
            })
        });

        const data = await response.json();

        if (!data.success) {
            throw new Error(data.message);
        }

        alert("Student deleted successfully!");
        await loadStudents();
    } catch (error) {
        console.error(error);
        alert("Delete failed: " + error.message);
    }
}

searchInput.addEventListener("input", renderStudents);
filterClass.addEventListener("change", renderStudents);
filterStatus.addEventListener("change", renderStudents);

document.getElementById("resetBtn").addEventListener("click", function() {
    document.getElementById("editId").value = "";
    document.getElementById("submitText").textContent = "Save Student →";
    if (adminPhotoPreview) adminPhotoPreview.src = defaultAdminAvatar;
});

document.getElementById("themeToggle").addEventListener("click", function() {
    document.body.classList.toggle("dark");
    const isDark = document.body.classList.contains("dark");
    this.textContent = isDark ? "☀" : "☾";
    localStorage.setItem("resultbookTheme", isDark ? "dark" : "light");
});

if (localStorage.getItem("resultbookTheme") === "dark") {
    document.body.classList.add("dark");
    document.getElementById("themeToggle").textContent = "☀";
}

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

function renderAll() {
    renderStudents();
    updateDashboard();
    renderResultSummary();
}

async function loadStudents() {
    try {
        const response = await fetch("php/get_students.php");
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load students");
        }

        students = data.students;
        renderAll();
    } catch (error) {
        console.error("Database Error:", error);
        alert("Unable to connect to database. Please check XAMPP.");
    }
}

loadStudents();

async function loadAdminAnalytics() {
    const subCanvas = document.getElementById("adminSubjectChart");
    const passCanvas = document.getElementById("adminPassChart");
    if (!subCanvas || !passCanvas) return;

    try {
        const res = await fetch("php/analytics.php");
        const data = await res.json();
        if (!data.success) return;

        new Chart(subCanvas, {
            type: "bar",
            data: {
                labels: data.subjects.map(s => s.subject),
                datasets: [{
                    label: "Average Score",
                    data: data.subjects.map(s => s.avg),
                    backgroundColor: ["#7e22ce", "#9333ea", "#a855f7", "#db2777", "#ec4899"],
                    borderRadius: 8
                }]
            },
            options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, max: 100 } } }
        });

        new Chart(passCanvas, {
            type: "doughnut",
            data: {
                labels: ["Passed", "Failed"],
                datasets: [{
                    data: [data.passed, data.failed],
                    backgroundColor: ["#20a779", "#e35d6a"]
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });
    } catch (e) {
        console.error(e);
    }
}

async function loadAdminNotices() {
    const list = document.getElementById("adminNoticeList");
    if (!list) return;
    try {
        const res = await fetch("php/notices.php");
        const data = await res.json();
        if (data.success && data.notices.length > 0) {
            list.innerHTML = data.notices.map(n => `
                <div class="result-item">
                    <div>
                        <strong>[${escapeHTML(n.category)}] ${escapeHTML(n.title)}</strong>
                        <p>${escapeHTML(n.message)} · <small>${escapeHTML(n.date)}</small></p>
                    </div>
                    <button class="action-btn delete-btn" onclick="deleteNotice(${n.notice_id})" title="Delete Notice">✕</button>
                </div>
            `).join("");
        } else {
            list.innerHTML = "<p>No notices published yet.</p>";
        }
    } catch (e) {
        console.error(e);
    }
}

const noticeForm = document.getElementById("noticeForm");
if (noticeForm) {
    noticeForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const title = document.getElementById("noticeTitle").value.trim();
        const category = document.getElementById("noticeCategory").value;
        const message = document.getElementById("noticeMessage").value.trim();

        const res = await fetch("php/notices.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "create", title, category, message })
        });
        const data = await res.json();
        if (data.success) {
            noticeForm.reset();
            loadAdminNotices();
        } else {
            alert(data.message);
        }
    });
}

async function deleteNotice(id) {
    await fetch("php/notices.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete", notice_id: id })
    });
    loadAdminNotices();
}

loadAdminAnalytics();
loadAdminNotices();