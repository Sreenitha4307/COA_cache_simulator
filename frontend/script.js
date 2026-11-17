// ==========================================
// COA CACHE REPLACEMENT SIMULATOR
// FIFO | LRU | LFU | MRU
// ==========================================

let hitChart = null;
let missChart = null;
let timeChart = null;


// ==========================================
// 1. CONNECT PYTHON FLASK BACKEND
// ==========================================

async function simulate(algorithm, pages, capacity) {

    const response = await fetch("/simulate", {
        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            algorithm: algorithm,
            pages: pages,
            capacity: capacity
        })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Simulation failed");
    }

    return data;
}


// ==========================================
// 2. GET AND VALIDATE USER INPUT
// ==========================================

function getInputs() {

    const pageInput =
        document.getElementById("pages").value.trim();

    if (!pageInput) {
        throw new Error("Enter page reference sequence.");
    }

    const values = pageInput.split(",").map(x => x.trim());

    if (values.some(x => x === "")) {
        throw new Error("Enter valid comma-separated page references.");
    }

    const pages = values.map(Number);

    const capacity = Number(
        document.getElementById("capacity").value
    );

    if (
        pages.length > 100 ||
        pages.some(x => !Number.isInteger(x) || x < 0)
    ) {
        throw new Error("Enter valid page references (maximum 100).");
    }

    if (
        !Number.isInteger(capacity) ||
        capacity < 1 ||
        capacity > 20
    ) {
        throw new Error("Cache size must be between 1 and 20.");
    }

    return { pages, capacity };
}


// ==========================================
// 3. UPDATE SIMULATION RESULT CARDS
// ==========================================

function updateResults(data) {

    document.getElementById("hits").textContent =
        data.hits;

    document.getElementById("misses").textContent =
        data.misses;

    document.getElementById("hitRatio").textContent =
        data.hit_ratio;

    document.getElementById("missRatio").textContent =
        data.miss_ratio;

    document.getElementById("details").textContent =
        data.details;
}


// ==========================================
// 4. RUN INDIVIDUAL ALGORITHM
// ==========================================

async function runSimulation() {

    try {

        const { pages, capacity } = getInputs();

        const algorithm =
            document.getElementById("algorithm").value;

        const data = await simulate(
            algorithm,
            pages,
            capacity
        );

        updateResults(data);

        document.getElementById("comparison").innerHTML = "";

    } catch (error) {

        alert(error.message);

    }
}


// ==========================================
// 5. COMPARE ALL FOUR ALGORITHMS
// ==========================================

async function compareAll() {

    try {

        const { pages, capacity } = getInputs();

        const algorithms = [
            "FIFO",
            "LRU",
            "LFU",
            "MRU"
        ];

        // Run all algorithms

        const results = await Promise.all(
            algorithms.map(algorithm =>
                simulate(algorithm, pages, capacity)
            )
        );

        // Update result cards using selected algorithm

        const selectedAlgorithm =
            document.getElementById("algorithm").value;

        const selectedResult = results.find(
            r => r.algorithm === selectedAlgorithm
        );

        if (selectedResult) {
            updateResults(selectedResult);
        }

        // Update comparison table

        const table =
            document.getElementById("comparison");

        table.innerHTML = "";

        results.forEach(data => {

            const row = document.createElement("tr");

            [
                data.algorithm,
                data.hits,
                data.misses,
                data.hit_ratio,
                data.miss_ratio,
                data.execution_time
            ].forEach(value => {

                const cell = document.createElement("td");

                cell.textContent = value;

                row.appendChild(cell);

            });

            table.appendChild(row);

        });

        // Generate graphs

        createCharts(results);

    } catch (error) {

        alert(error.message);

    }
}


// ==========================================
// 6. GENERATE PERFORMANCE ANALYSIS GRAPHS
// ==========================================

function createCharts(results) {

    // Check Chart.js

    if (typeof Chart === "undefined") {
        throw new Error("Chart.js is not loaded.");
    }

    const hitCanvas =
        document.getElementById("hitChart");

    const missCanvas =
        document.getElementById("missChart");

    const timeCanvas =
        document.getElementById("timeChart");

    if (!hitCanvas || !missCanvas || !timeCanvas) {
        throw new Error("Graph canvas elements are missing in index.html.");
    }

    // Extract data

    const labels = results.map(r => r.algorithm);

    const hitRatios =
        results.map(r => Number(r.hit_ratio));

    const missRatios =
        results.map(r => Number(r.miss_ratio));

    const executionTimes =
        results.map(r => Number(r.execution_time));

    // Destroy previous charts

    if (hitChart) hitChart.destroy();

    if (missChart) missChart.destroy();

    if (timeChart) timeChart.destroy();


    // Common chart styling

    const commonOptions = {

        responsive: true,

        maintainAspectRatio: false,

        plugins: {

            legend: {
                display: true,

                labels: {
                    color: "#e2e8f0",

                    font: {
                        size: 13,
                        weight: "bold"
                    }
                }
            },

            tooltip: {
                backgroundColor: "#1e293b",
                titleColor: "#ffffff",
                bodyColor: "#e2e8f0",
                borderColor: "#475569",
                borderWidth: 1,
                padding: 12
            }

        },

        scales: {

            x: {
                ticks: {
                    color: "#cbd5e1"
                },

                grid: {
                    display: false
                }
            },

            y: {
                beginAtZero: true,

                ticks: {
                    color: "#cbd5e1"
                },

                grid: {
                    color: "rgba(148, 163, 184, 0.15)"
                }
            }

        }

    };


    // ======================================
    // GRAPH 1: HIT RATIO - GREEN
    // ======================================

    hitChart = new Chart(hitCanvas, {

        type: "bar",

        data: {

            labels: labels,

            datasets: [{

                label: "Hit Ratio",

                data: hitRatios,

                backgroundColor: "rgba(34, 197, 94, 0.75)",

                borderColor: "#22c55e",

                borderWidth: 2,

                borderRadius: 8

            }]

        },

        options: {

            ...commonOptions,

            scales: {

                ...commonOptions.scales,

                y: {

                    ...commonOptions.scales.y,

                    max: 1,

                    title: {
                        display: true,
                        text: "Hit Ratio",
                        color: "#e2e8f0"
                    }

                }

            }

        }

    });


    // ======================================
    // GRAPH 2: MISS RATIO - RED
    // ======================================

    missChart = new Chart(missCanvas, {

        type: "bar",

        data: {

            labels: labels,

            datasets: [{

                label: "Miss Ratio",

                data: missRatios,

                backgroundColor: "rgba(239, 68, 68, 0.75)",

                borderColor: "#ef4444",

                borderWidth: 2,

                borderRadius: 8

            }]

        },

        options: {

            ...commonOptions,

            scales: {

                ...commonOptions.scales,

                y: {

                    ...commonOptions.scales.y,

                    max: 1,

                    title: {
                        display: true,
                        text: "Miss Ratio",
                        color: "#e2e8f0"
                    }

                }

            }

        }

    });


    // ======================================
    // GRAPH 3: EXECUTION TIME - PURPLE
    // ======================================

    timeChart = new Chart(timeCanvas, {

        type: "bar",

        data: {

            labels: labels,

            datasets: [{

                label: "Execution Time (ms)",

                data: executionTimes,

                backgroundColor: "rgba(168, 85, 247, 0.75)",

                borderColor: "#a855f7",

                borderWidth: 2,

                borderRadius: 8

            }]

        },

        options: {

            ...commonOptions,

            scales: {

                ...commonOptions.scales,

                y: {

                    ...commonOptions.scales.y,

                    title: {
                        display: true,
                        text: "Execution Time (milliseconds)",
                        color: "#e2e8f0"
                    }

                }

            }

        }

    });

}


// ==========================================
// END OF PROGRAM
// ==========================================