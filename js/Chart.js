let studentSubjectChart = null;
const chartDiv = document.createElement("div");
chartDiv.style.cssText = "margin-top:18px;padding:14px;border-radius:12px;border:1px solid #d8b4fe;background:rgba(255,255,255,0.85);";
chartDiv.innerHTML = `
    <h3 style="color:#6b21a8;margin-bottom:10px;font-size:15px;">📊 Subject-Wise Marks Graph</h3>
    <div style="height:220px;"><canvas id="studentResultGraph"></canvas></div>
`;
document.getElementById("printableMarksheet").appendChild(chartDiv);

const graphCtx = document.getElementById("studentResultGraph");
if (studentSubjectChart) studentSubjectChart.destroy();
studentSubjectChart = new Chart(graphCtx, {
    type: "bar",
    data: {
        labels: data.subjects.map(s => s.subject_name),
        datasets: [{
            label: "Marks Obtained",
            data: data.subjects.map(s => Number(s.marks_obtained)),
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