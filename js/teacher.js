// =====================================
// RESULTBOOK - TEACHER DASHBOARD
// =====================================

const themeToggle = document.getElementById("themeToggle");

if (localStorage.getItem("resultbookTheme") === "dark") {
    document.body.classList.add("dark");
    themeToggle.textContent = "☀";
}

themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    const isDark = document.body.classList.contains("dark");
    themeToggle.textContent = isDark ? "☀" : "☾";
    localStorage.setItem("resultbookTheme", isDark ? "dark" : "light");
});

function showSection(section, link) {
    document.getElementById("dashboardSection").hidden = section !== "dashboard";
    document.getElementById("studentsSection").hidden = section !== "students";
    document.getElementById("marksSection").hidden = section !== "marks";

    document.querySelectorAll(".sidebar nav a").forEach(a => {
        a.classList.remove("active");
    });

    if (link) link.classList.add("active");
}

let students = [];
let pendingMap = {};
let teacherChart = null;
let selectedStudentChart = null;

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function editStudentMarksDirectly(rollNo) {
    const marksNavLink = document.querySelectorAll(".sidebar nav a")[3];
    showSection("marks", marksNavLink);
    const select = document.getElementById("rollSelect");
    select.value = rollNo;
    select.dispatchEvent(new Event("change"));
}

function updateStudentDropdown() {
    const select = document.getElementById("rollSelect");
    const currentVal = select.value;

    // Sort: Pending students first, then completed
    const sortedStudents = [...students].sort((a, b) => {
        const aDone = !!pendingMap[a.roll_no];
        const bDone = !!pendingMap[b.roll_no];
        if (aDone === bDone) return 0;
        return aDone ? 1 : -1;
    });

    select.innerHTML =
        `<option value="">-- Select Student (Red = Pending Marks) --</option>` +
        sortedStudents.map(s => {
            const isDone = !!pendingMap[s.roll_no];
            return `
                <option
                    value="${escapeHTML(s.roll_no)}"
                    style="color: ${isDone ? "#15803d" : "#dc2626"}; font-weight: ${isDone ? "500" : "700"}; background-color: ${isDone ? "#ffffff" : "#fef2f2"};"
                >
                    ${isDone ? "✅" : "🔴 [PENDING]"} ${escapeHTML(s.roll_no)} - ${escapeHTML(s.name)} (${escapeHTML(s.course)})
                </option>
            `;
        }).join("");

    if (currentVal) {
        select.value = currentVal;
    }

    if (select.value && !pendingMap[select.value]) {
        select.style.borderColor = "#dc2626";
        select.style.color = "#dc2626";
        select.style.fontWeight = "700";
    } else {
        select.style.borderColor = "";
        select.style.color = "";
        select.style.fontWeight = "";
    }
}

async function loadStudents() {
    const recentBody = document.getElementById("recentStudents");
    const studentsBody = document.getElementById("studentsTable");

    try {
        const response = await fetch("php/teacher_get_students.php");
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Could not load students");
        }

        students = data.students || [];
        document.getElementById("totalStudents").textContent = students.length;

        const lastSeenId = Number(localStorage.getItem("rb_teacher_seen_student_id") || 0);
        const latestId = students.reduce((max, s) => Math.max(max, Number(s.student_id || 0)), 0);
        if (lastSeenId > 0 && latestId > lastSeenId) {
            const newlyRegistered = students.filter(s => Number(s.student_id) > lastSeenId);
            const namesText = newlyRegistered.map(s => `${s.name} (${s.roll_no})`).join(", ");
            const alertBox = document.getElementById("newStudentAlert");
            document.getElementById("newStudentAlertText").textContent =
                `🔔 New Student Registered: ${namesText} — Marks are pending!`;
            alertBox.style.display = "flex";
        }
        if (latestId > 0) {
            localStorage.setItem("rb_teacher_seen_student_id", String(latestId));
        }

        recentBody.innerHTML = students.slice(0, 5).map(s => `
            <tr>
                <td>${escapeHTML(s.roll_no)}</td>
                <td>${escapeHTML(s.name)}</td>
                <td>${escapeHTML(s.course)}</td>
                <td>${escapeHTML(s.semester)}</td>
            </tr>
        `).join("") || `<tr><td colspan="4">No students found</td></tr>`;

        await loadDashboardCounts();
    } catch (error) {
        console.error(error);
        recentBody.innerHTML = `<tr><td colspan="4">Unable to load students</td></tr>`;
        studentsBody.innerHTML = `<tr><td colspan="7">Unable to load students</td></tr>`;
    }
}

function renderStudents(list) {
    // Pending students appear first in Students tab too
    const sortedList = [...list].sort((a, b) => {
        const aDone = !!pendingMap[a.roll_no];
        const bDone = !!pendingMap[b.roll_no];
        if (aDone === bDone) return 0;
        return aDone ? 1 : -1;
    });

    document.getElementById("studentsTable").innerHTML =
        sortedList.map(s => {
            const isComplete = !!pendingMap[s.roll_no];
            return `
                <tr class="${isComplete ? "" : "pending-row"}">
                    <td><strong>${escapeHTML(s.roll_no)}</strong></td>
                    <td>${escapeHTML(s.name)}</td>
                    <td>${escapeHTML(s.email)}</td>
                    <td>${escapeHTML(s.course)}</td>
                    <td>${escapeHTML(s.semester)}</td>
                    <td>
                        ${isComplete
                            ? `<span class="status-badge done">Completed</span>`
                            : `<span class="status-badge pending">Pending</span>`}
                    </td>
                    <td>
                        <button type="button" class="edit-marks-btn" onclick="editStudentMarksDirectly('${escapeHTML(s.roll_no)}')">
                            ${isComplete ? "Edit Marks" : "Enter Marks"}
                        </button>
                    </td>
                </tr>
            `;
        }).join("") || `<tr><td colspan="7">No students found</td></tr>`;
}

document.getElementById("studentSearch").addEventListener("input", function () {
    const value = this.value.trim().toLowerCase();
    const filtered = students.filter(s =>
        String(s.name).toLowerCase().includes(value) ||
        String(s.roll_no).toLowerCase().includes(value)
    );
    renderStudents(filtered);
});

document.getElementById("rollSelect").addEventListener("change", async function () {
    const roll = this.value;
    const container = document.getElementById("subjectsContainer");
    const info = document.getElementById("studentInfo");
    const message = document.getElementById("marksMessage");
    const chartWrap = document.getElementById("selectedStudentChartWrap");

    if (roll && !pendingMap[roll]) {
        this.style.borderColor = "#dc2626";
        this.style.color = "#dc2626";
        this.style.fontWeight = "700";
    } else {
        this.style.borderColor = "";
        this.style.color = "";
        this.style.fontWeight = "";
    }

    container.innerHTML = "";
    info.textContent = "";
    message.textContent = "";
    chartWrap.style.display = "none";

    if (!roll) return;

    const student = students.find(s => s.roll_no === roll);
    if (student) {
        const isComplete = !!pendingMap[roll];
        info.innerHTML = `Student: ${escapeHTML(student.name)} | Roll No: ${escapeHTML(student.roll_no)} ` +
            (isComplete ? `<span class="status-badge done">Marks Entered</span>` : `<span class="status-badge pending">Pending Marks</span>`);
    }

    try {
        const response = await fetch(
            `php/teacher_get_marks.php?roll_no=${encodeURIComponent(roll)}`
        );
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Could not load marks");
        }

        container.innerHTML = (data.subjects || []).map(subject => `
            <label>
                ${escapeHTML(subject.subject_name)}
                (Maximum: ${Number(subject.max_marks)})
            </label>

            <input
                type="number"
                class="subject-mark"
                data-subject-id="${Number(subject.subject_id)}"
                min="0"
                max="${Number(subject.max_marks)}"
                step="1"
                value="${subject.marks_obtained === null ? "" : Number(subject.marks_obtained)}"
                placeholder="Enter marks"
                required
            >
        `).join("");

        if (!data.subjects || data.subjects.length === 0) {
            container.textContent = "No subjects found.";
        } else {
            chartWrap.style.display = "block";
            const canvas = document.getElementById("selectedStudentSubjectChart");
            if (selectedStudentChart) selectedStudentChart.destroy();
            selectedStudentChart = new Chart(canvas, {
                type: "bar",
                data: {
                    labels: data.subjects.map(s => s.subject_name),
                    datasets: [{
                        label: `Marks (${roll})`,
                        data: data.subjects.map(s => s.marks_obtained === null ? 0 : Number(s.marks_obtained)),
                        backgroundColor: ["#7e22ce", "#9333ea", "#a855f7", "#db2777", "#ec4899"],
                        borderRadius: 8
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: { y: { beginAtZero: true, max: 100 } }
                }
            });
        }
    } catch (error) {
        console.error(error);
        container.textContent = error.message;
    }
});

document.getElementById("marksForm").addEventListener("submit", async function (event) {
    event.preventDefault();

    const roll = document.getElementById("rollSelect").value;
    const inputs = [...document.querySelectorAll(".subject-mark")];
    const message = document.getElementById("marksMessage");

    if (!roll || inputs.length === 0) {
        message.textContent = "Please select a student first.";
        return;
    }

    for (const input of inputs) {
        const value = input.value.trim();
        const marks = Number(value);
        const max = Number(input.max);

        if (
            value === "" ||
            !Number.isInteger(marks) ||
            marks < 0 ||
            marks > max
        ) {
            message.textContent = `Enter valid marks between 0 and ${max}.`;
            input.focus();
            return;
        }
    }

    const marks = inputs.map(input => ({
        subject_id: Number(input.dataset.subjectId),
        marks_obtained: Number(input.value)
    }));

    const saveButton = this.querySelector('button[type="submit"]');
    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    try {
        const response = await fetch("php/teacher_save_marks.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                roll_no: roll,
                marks: marks
            })
        });

        const data = await response.json();

        message.textContent = data.message ||
            (data.success ? "Marks saved!" : "Could not save marks.");

        if (data.success) {
            await loadDashboardCounts();
            document.getElementById("rollSelect").dispatchEvent(new Event("change"));
            await loadTeacherAnalytics();
        }
    } catch (error) {
        console.error(error);
        message.textContent = "Error saving marks. Check your PHP files.";
    } finally {
        saveButton.disabled = false;
        saveButton.textContent = "Save / Update Marks";
    }
});

async function loadDashboardCounts() {
    try {
        const allStudents = students || [];
        let completed = 0;
        const pendingStudents = [];
        pendingMap = {};

        for (const student of allStudents) {
            const result = await fetch(
                `php/teacher_get_marks.php?roll_no=${encodeURIComponent(student.roll_no)}`
            );
            const marksData = await result.json();

            const isDone =
                marksData.success &&
                marksData.subjects.length > 0 &&
                marksData.subjects.every(s => s.marks_obtained !== null && s.marks_obtained !== "");

            pendingMap[student.roll_no] = isDone;
            if (isDone) {
                completed++;
            } else {
                pendingStudents.push(student);
            }
        }

        const pendingCount = allStudents.length - completed;
        document.getElementById("marksEntered").textContent = completed;
        document.getElementById("pendingResults").textContent = pendingCount;

        // 1. Red Pending Alert Banner inside Manage Marks
        const marksAlert = document.getElementById("marksPendingBanner");
        if (marksAlert) {
            if (pendingCount > 0) {
                const listPreview = pendingStudents
                    .map(s => `${escapeHTML(s.name)} (${escapeHTML(s.roll_no)})`)
                    .join(", ");
                marksAlert.style.display = "flex";
                marksAlert.innerHTML = `
                    <div>
                        <strong style="font-size:15.5px;">⚠️ Pending Marks Alert: Total ${pendingCount} Student${pendingCount > 1 ? "s" : ""} Pending!</strong>
                        <div style="font-size:13.5px;margin-top:4px;opacity:0.95;">
                            Pending Students: ${listPreview}
                        </div>
                    </div>
                    <span class="pending-count-pill">${pendingCount} Pending</span>
                `;
            } else {
                marksAlert.style.display = "none";
            }
        }

        // 2. Red Pending Badge on Sidebar Manage Marks Link
        const navBadge = document.getElementById("navPendingBadge");
        if (navBadge) {
            if (pendingCount > 0) {
                navBadge.textContent = pendingCount;
                navBadge.style.display = "inline-block";
            } else {
                navBadge.style.display = "none";
            }
        }

        // 3. Populate Select Student Dropdown with Red Pending Students First
        updateStudentDropdown();

        // 4. Dashboard Pending Table
        const pendingBody = document.getElementById("pendingStudentsBody");
        pendingBody.innerHTML = pendingStudents.length
            ? pendingStudents.map(s => `
                <tr class="pending-row">
                    <td><strong>${escapeHTML(s.roll_no)}</strong></td>
                    <td>${escapeHTML(s.name)}</td>
                    <td>${escapeHTML(s.course)}</td>
                    <td><span class="status-badge pending">Pending Marks</span></td>
                    <td>
                        <button type="button" class="edit-marks-btn" onclick="editStudentMarksDirectly('${escapeHTML(s.roll_no)}')">
                            ✏️ Edit Marks
                        </button>
                    </td>
                </tr>
            `).join("")
            : `<tr><td colspan="5" style="color:#16a34a;font-weight:bold;">✅ All students have marks entered!</td></tr>`;

        renderStudents(students);
    } catch (error) {
        console.error("Dashboard count error:", error);
    }
}

async function loadTeacherAnalytics() {
    const canvas = document.getElementById("teacherAnalyticsChart");
    if (!canvas) return;
    try {
        const res = await fetch("php/analytics.php");
        const data = await res.json();
        if (!data.success) return;

        const labels = data.subjects.map(s => s.subject);
        const avgs = data.subjects.map(s => s.avg);
        const highs = data.subjects.map(s => s.highest);

        if (teacherChart) teacherChart.destroy();
        teacherChart = new Chart(canvas, {
            type: "bar",
            data: {
                labels,
                datasets: [
                    {
                        label: "Average Marks",
                        data: avgs,
                        backgroundColor: "rgba(147, 51, 234, 0.75)",
                        borderRadius: 8
                    },
                    {
                        label: "Highest Marks",
                        data: highs,
                        backgroundColor: "rgba(236, 72, 153, 0.75)",
                        borderRadius: 8
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: { y: { beginAtZero: true, max: 100 } }
            }
        });
    } catch (e) {
        console.error("Analytics error:", e);
    }
}

loadStudents().then(loadTeacherAnalytics);