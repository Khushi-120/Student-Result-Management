(function initResultBookAI() {
    if (document.getElementById("rb-ai-widget")) return;

    const style = document.createElement("style");
    style.textContent = `
        #rb-ai-toggle {
            position: fixed;
            bottom: 24px;
            right: 24px;
            width: 58px;
            height: 58px;
            border-radius: 50%;
            border: none;
            background: linear-gradient(135deg, #7c3aed, #db2777);
            color: #fff;
            font-size: 24px;
            cursor: pointer;
            box-shadow: 0 12px 28px rgba(124, 58, 237, 0.42);
            z-index: 9999;
            display: grid;
            place-items: center;
            transition: transform 0.25s ease;
        }
        #rb-ai-toggle:hover { transform: scale(1.08); }

        #rb-ai-box {
            display: none;
            position: fixed;
            bottom: 94px;
            right: 24px;
            width: 365px;
            max-width: calc(100vw - 32px);
            height: 490px;
            max-height: calc(100vh - 120px);
            background: #ffffff;
            color: #1e1b4b;
            border-radius: 22px;
            border: 1px solid rgba(139, 92, 246, 0.25);
            box-shadow: 0 22px 50px rgba(24, 15, 48, 0.28);
            z-index: 9999;
            flex-direction: column;
            overflow: hidden;
            font-family: 'DM Sans', sans-serif;
        }
        body.dark #rb-ai-box {
            background: #1a1530;
            color: #f3e8ff;
            border-color: rgba(167, 139, 250, 0.28);
        }
        #rb-ai-box.open { display: flex; }

        .rb-ai-header {
            padding: 15px 18px;
            background: linear-gradient(135deg, #3b1d78, #7c3aed);
            color: #fff;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }
        .rb-ai-header h4 { margin: 0; font-size: 15px; font-weight: 700; }
        .rb-ai-header small { font-size: 11px; color: #e9d5ff; }

        .rb-ai-messages {
            flex: 1;
            padding: 14px;
            overflow-y: auto;
            display: flex;
            flex-direction: column;
            gap: 10px;
            font-size: 13.5px;
            line-height: 1.5;
        }

        .rb-msg-bot {
            align-self: flex-start;
            background: #f5f3ff;
            color: #1e1b4b;
            padding: 10px 14px;
            border-radius: 14px 14px 14px 4px;
            max-width: 86%;
            border: 1px solid rgba(139, 92, 246, 0.16);
        }
        body.dark .rb-msg-bot {
            background: #261f42;
            color: #f3e8ff;
        }

        .rb-msg-user {
            align-self: flex-end;
            background: linear-gradient(135deg, #7c3aed, #6366f1);
            color: #fff;
            padding: 10px 14px;
            border-radius: 14px 14px 4px 14px;
            max-width: 82%;
        }

        .rb-ai-chips {
            display: flex;
            gap: 6px;
            padding: 8px 12px;
            overflow-x: auto;
            border-top: 1px solid rgba(139, 92, 246, 0.12);
            background: rgba(139, 92, 246, 0.04);
        }
        .rb-ai-chips button {
            white-space: nowrap;
            padding: 5px 10px;
            border-radius: 999px;
            border: 1px solid rgba(124, 58, 237, 0.3);
            background: transparent;
            color: #6d28d9;
            font-size: 11.5px;
            font-weight: 600;
            cursor: pointer;
        }
        body.dark .rb-ai-chips button { color: #d8b4fe; }
        .rb-ai-chips button:hover { background: rgba(124, 58, 237, 0.12); }

        .rb-ai-input-row {
            display: flex;
            gap: 8px;
            padding: 10px 12px;
            border-top: 1px solid rgba(139, 92, 246, 0.16);
        }
        .rb-ai-input-row input {
            flex: 1;
            padding: 10px 12px;
            border-radius: 10px;
            border: 1px solid rgba(139, 92, 246, 0.3);
            font-size: 13px;
            outline: none;
            background: transparent;
            color: inherit;
        }
        .rb-ai-input-row button {
            padding: 9px 14px;
            border-radius: 10px;
            border: none;
            background: #7c3aed;
            color: #fff;
            font-weight: 700;
            cursor: pointer;
        }
    `;
    document.head.appendChild(style);

    const wrapper = document.createElement("div");
    wrapper.id = "rb-ai-widget";
    wrapper.innerHTML = `
        <button id="rb-ai-toggle" title="Ask ResultBook AI">🤖</button>
        <div id="rb-ai-box">
            <div class="rb-ai-header">
                <div>
                    <h4>✦ ResultBook AI Assistant</h4>
                    <small>● Live Academic Support</small>
                </div>
                <button id="rb-ai-close" style="background:none;border:none;color:#fff;font-size:18px;cursor:pointer;">✕</button>
            </div>
            <div class="rb-ai-messages" id="rb-ai-messages">
                <div class="rb-msg-bot">
                    Hello! I am <b>ResultBook AI</b>. Ask me about any <b>student's result by roll number or name</b>, the <b>class topper</b>, <b>pass/fail statistics</b>, <b>passing rules</b>, or <b>latest notices</b>.
                </div>
            </div>
            <div class="rb-ai-chips">
                <button data-q="Who is the class topper?">🏆 Topper</button>
                <button data-q="Show class statistics">📊 Stats</button>
                <button data-q="What are the latest notices?">📢 Notices</button>
                <button data-q="What is the passing criteria?">ℹ️ Pass Rules</button>
            </div>
            <form class="rb-ai-input-row" id="rb-ai-form">
                <input type="text" id="rb-ai-input" placeholder="Enter roll number or ask a question..." required>
                <button type="submit">Send</button>
            </form>
        </div>
    `;
    document.body.appendChild(wrapper);

    const box = document.getElementById("rb-ai-box");
    const msgs = document.getElementById("rb-ai-messages");
    const input = document.getElementById("rb-ai-input");

    document.getElementById("rb-ai-toggle").onclick = () => box.classList.toggle("open");
    document.getElementById("rb-ai-close").onclick = () => box.classList.remove("open");

    function addMsg(html, isUser = false) {
        const div = document.createElement("div");
        div.className = isUser ? "rb-msg-user" : "rb-msg-bot";
        div.innerHTML = html;
        msgs.appendChild(div);
        msgs.scrollTop = msgs.scrollHeight;
    }

    async function fetchLiveStudents() {
        try {
            const res = await fetch("php/get_students.php");
            const data = await res.json();
            return Array.isArray(data) ? data : (data.students || []);
        } catch {
            return JSON.parse(localStorage.getItem("students") || "[]");
        }
    }

    function normalizeStudent(s) {
        let marksObj = {};
        let marksArr = [];

        if (Array.isArray(s.subjects) && s.subjects.length > 0) {
            s.subjects.forEach(sub => {
                const val = Number(sub.marks_obtained ?? sub.marks ?? 0);
                marksObj[sub.subject_name || "Subject"] = val;
                marksArr.push(val);
            });
        } else if (Array.isArray(s.marks) && s.marks.length > 0) {
            marksArr = s.marks.map(Number);
            const names = ["Mathematics", "Data Structures", "DBMS", "Operating Systems", "Web Technology"];
            marksArr.forEach((v, i) => { marksObj[names[i] || `Subject ${i + 1}`] = v; });
        } else {
            const m1 = Number(s.subject1 ?? s.mathematics ?? 0);
            const m2 = Number(s.subject2 ?? s.data_structures ?? 0);
            const m3 = Number(s.subject3 ?? s.dbms ?? 0);
            const m4 = Number(s.subject4 ?? s.operating_systems ?? 0);
            const m5 = Number(s.subject5 ?? s.web_technology ?? 0);
            marksObj = {
                Mathematics: m1,
                "Data Structures": m2,
                DBMS: m3,
                "Operating Systems": m4,
                "Web Technology": m5
            };
            marksArr = [m1, m2, m3, m4, m5];
        }

        const total = s.total !== undefined
            ? Number(s.total)
            : marksArr.reduce((acc, n) => acc + n, 0);

        const maxTotal = Number(s.maximum ?? (marksArr.length * 100 || 500));
        const pct = s.percentage !== undefined
            ? Number(s.percentage)
            : (maxTotal > 0 ? Number(((total / maxTotal) * 100).toFixed(2)) : 0);

        let passed = false;
        if (s.status) {
            passed = String(s.status).toLowerCase() === "pass";
        } else {
            passed = marksArr.length > 0 && marksArr.every(m => m >= 35) && total > 0;
        }

        return {
            name: s.name || "Unknown",
            roll: String(s.roll ?? s.roll_no ?? "").trim(),
            cls: s.studentClass || s.class || s.course || "B.Tech",
            total,
            maxTotal,
            pct,
            passed,
            marks: marksObj
        };
    }

    async function generateSmartReply(query) {
        const q = query.toLowerCase().trim();

        // 1. Passing Criteria
        if (q.includes("criteria") || q.includes("rule") || q.includes("minimum") || q.includes("passing marks")) {
            return "ℹ️ <b>Passing Criteria:</b> A student must score at least <b>35 out of 100</b> in every individual subject to pass the semester.";
        }

        // 2. Notices
        if (q.includes("notice") || q.includes("exam") || q.includes("update") || q.includes("announcement")) {
            try {
                const res = await fetch("php/notices.php");
                const ndata = await res.json();
                if (ndata.success && ndata.notices.length > 0) {
                    const top2 = ndata.notices.slice(0, 2).map(n => `• <b>${n.title}:</b> ${n.message}`).join("<br>");
                    return `📢 <b>Latest Notices:</b><br>${top2}`;
                }
            } catch {}
            return "📢 There are no new notices on the board right now.";
        }

        const rawStudents = await fetchLiveStudents();
        const parsed = rawStudents.map(normalizeStudent);

        // 3. Lookup by Roll Number or Student Name
        const rollMatch = q.match(/\b\d+\b/);
        const matchedStudent = parsed.find(st =>
            (rollMatch && st.roll === rollMatch[0]) ||
            (st.name.length > 2 && q.includes(st.name.toLowerCase()))
        );

        if (matchedStudent) {
            const weakSubs = Object.entries(matchedStudent.marks)
                .filter(([, score]) => score < 35)
                .map(([sub]) => sub);

            const feedback = matchedStudent.passed
                ? "🎉 Great job! All subjects have been cleared."
                : `💡 Focus needed in: <b>${weakSubs.join(", ") || "Pending subjects"}</b>. Don't lose hope, your time will come!`;

            return `
                <b>🎓 ${matchedStudent.name}</b> (Roll No: ${matchedStudent.roll})<br>
                Class: ${matchedStudent.cls}<br>
                Total Marks: <b>${matchedStudent.total} / ${matchedStudent.maxTotal}</b> (${matchedStudent.pct}%)<br>
                Status: <b style="color:${matchedStudent.passed ? '#16a34a' : '#dc2626'};">${matchedStudent.passed ? 'PASS' : 'FAIL'}</b><br>
                <small>${feedback}</small>
            `;
        }

        // 4. Class Topper
        if (q.includes("topper") || q.includes("highest") || q.includes("first") || q.includes("rank")) {
            if (parsed.length === 0) return "No student records are currently available in the database.";
            const topper = [...parsed].sort((a, b) => b.pct - a.pct)[0];
            return `🏆 The current Class Topper is <b>${topper.name}</b> (Roll No: ${topper.roll}) with <b>${topper.pct}%</b> (${topper.total}/${topper.maxTotal})!`;
        }

        // 5. Class Statistics
        if (q.includes("stat") || q.includes("summary") || q.includes("count") || q.includes("total") || q.includes("how many") || q.includes("pass") || q.includes("fail")) {
            const totalCnt = parsed.length;
            const passCnt = parsed.filter(s => s.passed).length;
            const failCnt = totalCnt - passCnt;
            return `📊 <b>Live Class Summary:</b><br>• Total Students: <b>${totalCnt}</b><br>• Passed: <b>${passCnt}</b><br>• Failed / Pending: <b>${failCnt}</b>`;
        }

        return "You can ask me for any student's result by <b>Roll Number</b> or <b>Name</b>, the <b>Class Topper</b>, <b>Class Statistics</b>, <b>Passing Criteria</b>, or <b>Latest Notices</b>.";
    }

    document.getElementById("rb-ai-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (!text) return;
        addMsg(text, true);
        input.value = "";
        const reply = await generateSmartReply(text);
        addMsg(reply, false);
    });

    document.querySelectorAll(".rb-ai-chips button").forEach(btn => {
        btn.addEventListener("click", async () => {
            const q = btn.dataset.q;
            addMsg(q, true);
            const reply = await generateSmartReply(q);
            addMsg(reply, false);
        });
    });
})();