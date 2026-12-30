
const steelSpecimen = document.getElementById("steelSpecimen");
const emeryPaper = document.getElementById("emeryPaper");
const distilledWater = document.getElementById("distilledWater");

const specimenVisual = document.createElement("div");
specimenVisual.className = "specimen-visual";

steelSpecimen.parentNode.insertBefore(specimenVisual, steelSpecimen);
specimenVisual.appendChild(steelSpecimen);

const rinseStream = document.createElement("div");
rinseStream.className = "rinse-stream";
specimenVisual.appendChild(rinseStream);

for (let i = 0; i < 6; i++) {
    const drop = document.createElement("span");
    drop.className = "rinse-drop";
    specimenVisual.appendChild(drop);
}

const instructionText = document.getElementById("instructionText");
const experimentStatus = document.getElementById("experimentStatus");
const connectionMessage = document.getElementById("connectionMessage");

const preparationStatus = document.getElementById("preparationStatus");
const polishingStatus = document.getElementById("polishingStatus");
const cleaningStatus = document.getElementById("cleaningStatus");
const dryingStatus = document.getElementById("dryingStatus");

const confirmDrying = document.getElementById("confirmDrying");
const resetBtn = document.getElementById("resetBtn");

const specimenStage = document.getElementById("specimenStage");
const specimenControls = document.getElementById("specimenControls");

const electrolyteStage = document.getElementById("electrolyteStage");
const electrolyteControls = document.getElementById("electrolyteControls");
const prepareSolution = document.getElementById("prepareSolution");
const electrolyteMessage = document.getElementById("electrolyteMessage");

const electrodeSetupStage = document.getElementById("electrodeSetupStage");
const electrodeSetupControls = document.getElementById("electrodeSetupControls");
const setupMessage = document.getElementById("setupMessage");

const observationContent = document.getElementById("observationContent");
const resultsContent = document.getElementById("resultsContent");

const voiceLanguage = document.getElementById("voiceLanguage");
const playVoiceBtn = document.getElementById("playVoiceBtn");
const stopVoiceBtn = document.getElementById("stopVoiceBtn");

const potentiostatContainer = document.getElementById("potentiostatContainer");
const cellContainer = document.getElementById("cellContainer");
const wiringArea = document.querySelector(".wiring-area");
const wiringOverlay = document.getElementById("wiringOverlay");

const ocpStage = document.getElementById("ocpStage");
const ocpControls = document.getElementById("ocpControls");
const ocpValue = document.getElementById("ocpValue");
const ocpStatus = document.getElementById("ocpStatus");
const startOCP = document.getElementById("startOCP");
const stopOCP = document.getElementById("stopOCP");
const ocpReadingsBody = document.getElementById("ocpReadingsBody");

const ocpReadingPopup = document.getElementById("ocpReadingPopup");
const ocpPopupInterval = document.getElementById("ocpPopupInterval");
const continueOCP = document.getElementById("continueOCP");
const studentOCPContainer = document.getElementById("studentOCPContainer");

let ocpTimer = null;
let ocpChartInstance = null;
let ocpReadings = [];
let ocpStableSince = null;
let ocpInitialReading = null;
let ocpManualEntry = null;
let ocpMeasurementFinished = false;
let ocpIntervalIndex = 0;

const ocpIntervals = [5, 10, 15, 20, 25];

let stage = "polishing";
let rinseTimer = null;
let rinseRunning = false;

let activePort = null;
let activeWire = null;
let completedWires = new Set();
let equipmentLoaded = false;
let originalTerminalFills = {};
let voiceActive = false;
let voiceUpdateTimer = null;

let emeryClone = null;
let emeryDragging = false;
let emeryMoved = false;
let emeryPointerType = "";
let emeryStartX = 0;
let emeryStartY = 0;
let emerySelected = false;
let emeryOffsetX = 0;
let emeryOffsetY = 0;

const hindiInstructions = {
    "Polish the exposed surface of the mild steel specimen using emery paper.": "एमरी पेपर की सहायता से माइल्ड स्टील नमूने की सतह को पॉलिश करें।",
    "Polishing completed. Select distilled water, then click the steel specimen to rinse it.": "पॉलिशिंग पूरी हो गई है। डिस्टिल्ड वाटर चुनें और स्टील नमूने पर क्लिक करके उसे साफ करें।",
    "Rinsing completed. Allow the specimen to air-dry completely, then confirm below.": "सफाई पूरी हो गई है। नमूने को हवा में पूरी तरह सूखने दें और फिर नीचे पुष्टि करें।",
    "Prepare 100 mL of 3.5% NaCl solution using 3.50 g of sodium chloride.": "3.50 ग्राम सोडियम क्लोराइड का उपयोग करके 100 मिलीलीटर 3.5 प्रतिशत NaCl घोल तैयार करें।",
    "Drag each potentiostat terminal wire to its matching electrode terminal on the electrochemical cell.": "पोटेंशियोस्टैट के प्रत्येक टर्मिनल वायर को इलेक्ट्रोकेमिकल सेल के उसके संबंधित इलेक्ट्रोड टर्मिनल से जोड़ें।",
    "Three-electrode wiring completed. Click Start OCP to measure the open circuit potential.": "तीनों इलेक्ट्रोड का कनेक्शन पूरा हो गया है। ओपन सर्किट पोटेंशियल मापने के लिए Start OCP पर क्लिक करें।",
    "Record the displayed OCP reading manually before proceeding to the next interval.": "अगले अंतराल पर जाने से पहले स्क्रीन पर दिखाई गई OCP रीडिंग को अपनी ऑब्जर्वेशन टेबल में लिखें।",
    "Wait for the next reading interval. Record each displayed OCP value manually.": "अगली रीडिंग का इंतजार करें। स्क्रीन पर दिखाई देने वाली प्रत्येक OCP वैल्यू को स्वयं लिखें।",
    "Enter the five OCP readings you manually recorded in the observation table.": "ऑब्जर्वेशन टेबल में अपने द्वारा लिखी गई पांचों OCP रीडिंग दर्ज करें।",
    "OCP measurement started. Wait for the first reading interval and record the displayed value manually.": "OCP मापन शुरू हो गया है। पहली रीडिंग का इंतजार करें और दिखाई गई वैल्यू को स्वयं लिखें।",
    "OCP measurement and student observations completed successfully.": "OCP मापन और आपकी ऑब्जर्वेशन सफलतापूर्वक पूरी हो गई है।"
};

function message(text, color = "#2878a5") {
    connectionMessage.textContent = text;
    connectionMessage.style.color = color;
}

function showStage(active) {
    specimenStage.hidden = active !== "specimen";
    specimenControls.hidden = active !== "specimen";

    electrolyteStage.hidden = active !== "electrolyte";
    electrolyteControls.hidden = active !== "electrolyte";

    electrodeSetupStage.hidden = active !== "electrodes";
    electrodeSetupControls.hidden = active !== "electrodes";

    ocpStage.hidden = active !== "ocp";
    ocpControls.hidden = active !== "ocp";
}

function speakInstruction() {
    if (!("speechSynthesis" in window)) {
        alert("Voice instructions are not supported in this browser.");
        return;
    }

    if (!voiceActive) return;

    clearTimeout(voiceUpdateTimer);
    speechSynthesis.cancel();

    const englishText = instructionText.textContent.trim();
    const isHindi = voiceLanguage.value === "hi-IN";
    const spokenText = isHindi
        ? hindiInstructions[englishText] || englishText
        : englishText;

    const speech = new SpeechSynthesisUtterance(spokenText);
    speech.lang = voiceLanguage.value;
    speech.rate = 0.9;
    speech.pitch = 1;

    const voices = speechSynthesis.getVoices();

    const selectedVoice = voices.find(function(voice) {
        return voice.lang.toLowerCase() === voiceLanguage.value.toLowerCase();
    }) || voices.find(function(voice) {
        return voice.lang.toLowerCase().startsWith(
            voiceLanguage.value.substring(0, 2).toLowerCase()
        );
    });

    if (selectedVoice) speech.voice = selectedVoice;

    speechSynthesis.speak(speech);
}

function stopVoice() {
    voiceActive = false;
    clearTimeout(voiceUpdateTimer);

    if ("speechSynthesis" in window) {
        speechSynthesis.cancel();
    }
}

playVoiceBtn.addEventListener("click", function() {
    voiceActive = true;
    speakInstruction();
});

stopVoiceBtn.addEventListener("click", stopVoice);

voiceLanguage.addEventListener("change", function() {
    if (voiceActive) speakInstruction();
});

const instructionObserver = new MutationObserver(function() {
    if (!voiceActive) return;

    clearTimeout(voiceUpdateTimer);
    voiceUpdateTimer = setTimeout(speakInstruction, 150);
});

instructionObserver.observe(instructionText, {
    childList: true,
    characterData: true,
    subtree: true
});

emeryPaper.draggable = false;

function completePolishing() {
    if (stage !== "polishing") return;

    stage = "cleaning";
    emerySelected = false;

    emeryPaper.classList.remove("selected");
    steelSpecimen.classList.add("polished");

    polishingStatus.textContent = "✓ Surface Polishing";
    preparationStatus.textContent = "In Progress";

    instructionText.textContent = "Polishing completed. Select distilled water, then click the steel specimen to rinse it.";

    experimentStatus.textContent = "Cleaning in Progress";
    message("Select distilled water to continue.", "#28734d");
}

function startEmeryDrag(event) {
    if (stage !== "polishing") return;

    if (event.pointerType !== "touch" && event.button !== 0) return;

    event.preventDefault();

    const rect = emeryPaper.getBoundingClientRect();

    emeryStartX = event.clientX;
    emeryStartY = event.clientY;
    emeryPointerType = event.pointerType;
    emeryMoved = false;
    emeryOffsetX = event.clientX - rect.left;
    emeryOffsetY = event.clientY - rect.top;

    emeryClone = emeryPaper.cloneNode(true);
    emeryClone.removeAttribute("id");

    Object.assign(emeryClone.style, {
        position: "fixed",
        left: rect.left + "px",
        top: rect.top + "px",
        width: rect.width + "px",
        height: rect.height + "px",
        margin: "0",
        zIndex: "999999",
        pointerEvents: "none",
        opacity: "0.9",
        touchAction: "none"
    });

    document.body.appendChild(emeryClone);

    emeryDragging = true;
    emeryPaper.style.opacity = "0.3";

    message("Move the emery paper onto the steel specimen.");
}

function moveEmeryDrag(event) {
    if (!emeryDragging || !emeryClone) return;

    event.preventDefault();

    if (Math.hypot(event.clientX - emeryStartX, event.clientY - emeryStartY) > 8) {
        emeryMoved = true;
    }

    emeryClone.style.left = (event.clientX - emeryOffsetX) + "px";
    emeryClone.style.top = (event.clientY - emeryOffsetY) + "px";
}

function finishEmeryDrag(event) {
    if (!emeryDragging) return;

    const target = document.elementFromPoint(event.clientX, event.clientY);

    const droppedOnSteel = target && (
        target === steelSpecimen ||
        target.closest("#steelSpecimen")
    );

    if (emeryClone) {
        emeryClone.remove();
        emeryClone = null;
    }

    emeryDragging = false;
    emeryPaper.style.opacity = "";

    if (droppedOnSteel && stage === "polishing") {
        completePolishing();
    } else if (emeryPointerType === "touch" && !emeryMoved && stage === "polishing") {
        emerySelected = true;
        emeryPaper.classList.add("selected");
        message("Emery paper selected. Now tap the steel specimen to polish it.");
    } else {
        message("Drop the emery paper directly onto the steel specimen.", "#c0392b");
    }

    emeryPointerType = "";
}

function cancelEmeryDrag() {
    if (!emeryDragging) return;

    if (emeryClone) {
        emeryClone.remove();
        emeryClone = null;
    }

    emeryDragging = false;
    emeryPaper.style.opacity = "";
    emeryPointerType = "";
    emeryMoved = false;

    message("Drag cancelled. Try again.", "#c0392b");
}

emeryPaper.addEventListener("pointerdown", startEmeryDrag);

document.addEventListener("pointermove", moveEmeryDrag, {
    passive: false
});

document.addEventListener("pointerup", finishEmeryDrag);
document.addEventListener("pointercancel", cancelEmeryDrag);

steelSpecimen.addEventListener("dragover", function(event) {
    if (stage === "polishing") event.preventDefault();
});

steelSpecimen.addEventListener("drop", function(event) {
    event.preventDefault();

    if (stage === "polishing") {
        completePolishing();
    }
});

distilledWater.addEventListener("click", function() {
    if (stage === "cleaning") {
        stage = "rinsing";
        distilledWater.classList.add("selected");
        message("Distilled water selected. Now click the steel specimen to rinse it.");
    } else if (stage === "polishing") {
        message("Polish the specimen before using distilled water.", "#c0392b");
    } else if (stage === "rinsing") {
        message("Distilled water is selected. Now click the steel specimen.");
    }
});

steelSpecimen.addEventListener("click", function() {
    if (stage === "polishing" && emerySelected) {
        completePolishing();
        return;
    }

    if (stage === "polishing") {
        message("Polish the specimen with emery paper first.", "#c0392b");
        return;
    }

    if (stage === "cleaning") {
        message("Select distilled water before rinsing.", "#c0392b");
        return;
    }

    if (stage === "rinsing") {
        if (rinseRunning) return;

        rinseRunning = true;
        specimenVisual.classList.add("rinsing");
        steelSpecimen.style.filter = "brightness(1.3) saturate(1.15)";

        message("Distilled water is rinsing the steel specimen...", "#168ed0");

        rinseTimer = setTimeout(function() {
            specimenVisual.classList.remove("rinsing");
            steelSpecimen.style.filter = "";
            rinseRunning = false;
            rinseTimer = null;

            stage = "drying";

            cleaningStatus.textContent = "✓ Distilled Water Cleaning";
            dryingStatus.textContent = "◷ Air Drying";

            instructionText.textContent = "Rinsing completed. Allow the specimen to air-dry completely, then confirm below.";

            experimentStatus.textContent = "Air Drying";
            confirmDrying.disabled = false;

            message("Rinsing completed. Confirm after air-drying.", "#28734d");
        }, 3000);
    }
});

confirmDrying.addEventListener("click", function() {
    if (stage !== "drying") return;

    stage = "electrolyte";
    steelSpecimen.classList.add("prepared");

    dryingStatus.textContent = "✓ Air Drying";
    preparationStatus.textContent = "Completed";
    confirmDrying.disabled = true;

    showStage("electrolyte");

    experimentStatus.textContent = "Electrolyte Preparation";
    instructionText.textContent = "Prepare 100 mL of 3.5% NaCl solution using 3.50 g of sodium chloride.";

    electrolyteMessage.textContent = "Dissolve 3.50 g NaCl in distilled water and make the final volume up to 100 mL.";

    message("Specimen preparation completed.", "#28734d");
});

const wireConnections = {
    wePort: {
        target: "weElectrodeTerminal",
        color: "#e53935",
        label: "WE",
        status: "weWireStatus"
    },
    rePort: {
        target: "reElectrodeTerminal",
        color: "#2878c8",
        label: "RE",
        status: "reWireStatus"
    },
    cePort: {
        target: "ceElectrodeTerminal",
        color: "#269653",
        label: "CE",
        status: "ceWireStatus"
    }
};

async function loadEquipment() {
    if (equipmentLoaded) {
        setupMessage.textContent = "Equipment ready. Connect WE, RE and CE wires.";
        requestAnimationFrame(redrawWires);
        return;
    }

    setupMessage.textContent = "Loading potentiostat and electrochemical cell...";

    try {
        const responses = await Promise.all([
            fetch("./images/potentiostat.svg"),
            fetch("./images/electrochemical-cell.svg")
        ]);

        if (!responses[0].ok || !responses[1].ok) {
            throw new Error("Equipment SVG files could not be loaded.");
        }

        const svgTexts = await Promise.all([
            responses[0].text(),
            responses[1].text()
        ]);

        potentiostatContainer.innerHTML = svgTexts[0];
        cellContainer.innerHTML = svgTexts[1];

        const potentiostat = potentiostatContainer.querySelector("svg");
        const cell = cellContainer.querySelector("svg");

        if (!potentiostat || !cell) {
            throw new Error("Invalid equipment SVG.");
        }

        potentiostat.removeAttribute("width");
        potentiostat.removeAttribute("height");
        cell.removeAttribute("width");
        cell.removeAttribute("height");

        for (const portId in wireConnections) {
            const config = wireConnections[portId];
            const port = potentiostatContainer.querySelector("#" + portId);
            const target = cellContainer.querySelector("#" + config.target);

            if (!port || !target) {
                throw new Error("Missing SVG terminal: " + portId);
            }

            originalTerminalFills[config.target] = target.getAttribute("fill");
        }

        equipmentLoaded = true;
        initializeWiring();

        requestAnimationFrame(redrawWires);

        setupMessage.textContent = "Equipment ready. Drag each potentiostat terminal to its matching cell terminal.";
    } catch (error) {
        console.error(error);
        setupMessage.textContent = "Equipment could not load. Check the equipment SVG files.";
    }
}

function getPoint(element) {
    const rect = element.getBoundingClientRect();
    const area = wiringArea.getBoundingClientRect();

    return {
        x: rect.left + rect.width / 2 - area.left,
        y: rect.top + rect.height / 2 - area.top
    };
}

function updateOverlaySize() {
    const area = wiringArea.getBoundingClientRect();

    wiringOverlay.setAttribute("width", area.width);
    wiringOverlay.setAttribute("height", area.height);
    wiringOverlay.setAttribute("viewBox", "0 0 " + area.width + " " + area.height);
}

function drawWire(start, end, color, temporary = false) {
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");

    line.setAttribute("x1", start.x);
    line.setAttribute("y1", start.y);
    line.setAttribute("x2", end.x);
    line.setAttribute("y2", end.y);
    line.setAttribute("stroke", color);
    line.setAttribute("stroke-width", "5");
    line.setAttribute("stroke-linecap", "round");

    if (temporary) line.setAttribute("stroke-dasharray", "9 6");

    wiringOverlay.appendChild(line);
    return line;
}

function initializeWiring() {
    for (const portId in wireConnections) {
        const port = potentiostatContainer.querySelector("#" + portId);
        const portHitArea = potentiostatContainer.querySelector(
            '[data-port-hit-area="' + portId + '"]'
        );

        port.style.cursor = "grab";
        portHitArea.style.cursor = "grab";
        portHitArea.style.touchAction = "none";

        portHitArea.addEventListener("pointerdown", function(event) {
            if (stage !== "electrodes" || completedWires.has(portId)) return;

            event.preventDefault();

            if (activeWire) activeWire.remove();

            activePort = portId;
            port.classList.add("wire-active");

            updateOverlaySize();

            const start = getPoint(port);

            activeWire = drawWire(
                start,
                start,
                wireConnections[portId].color,
                true
            );

            setupMessage.textContent = "Drag the " + wireConnections[portId].label + " wire to its matching cell terminal.";
        });
    }
}

document.addEventListener("pointermove", function(event) {
    if (!activeWire) return;

    if (event.cancelable) event.preventDefault();

    const area = wiringArea.getBoundingClientRect();

    activeWire.setAttribute("x2", event.clientX - area.left);
    activeWire.setAttribute("y2", event.clientY - area.top);
});

document.addEventListener("pointerup", function(event) {
    if (!activePort || !activeWire) return;

    const portId = activePort;
    const config = wireConnections[portId];

    const targetElement = document.elementFromPoint(event.clientX, event.clientY);
    const targetHitArea = targetElement
        ? targetElement.closest('[data-electrode-target="' + config.target + '"]')
        : null;
    const correctTarget = targetHitArea
        ? cellContainer.querySelector("#" + config.target)
        : null;

    if (correctTarget) {
        const port = potentiostatContainer.querySelector("#" + portId);
        const portHitArea = potentiostatContainer.querySelector(
            '[data-port-hit-area="' + portId + '"]'
        );

        activeWire.remove();
        activeWire = null;
        completedWires.add(portId);

        port.classList.remove("wire-active");
        port.style.cursor = "default";
        portHitArea.style.cursor = "default";

        correctTarget.classList.add("wire-connected");
        correctTarget.setAttribute("fill", config.color);

        const status = document.getElementById(config.status);
        if (status) status.textContent = "✓ " + config.label + " Connected";

        setupMessage.textContent = config.label + " wire connected successfully!";

        redrawWires();

        if (completedWires.size === 3) finishWiring();
    } else {
        activeWire.remove();
        activeWire = null;

        const port = potentiostatContainer.querySelector("#" + portId);
        port.classList.remove("wire-active");

        setupMessage.textContent = "Incorrect connection. Connect " + config.label + " to its matching terminal.";
    }

    activePort = null;
});

document.addEventListener("pointercancel", function() {
    if (activeWire) activeWire.remove();
    activeWire = null;

    if (activePort) {
        const port = potentiostatContainer.querySelector("#" + activePort);
        if (port) port.classList.remove("wire-active");
    }

    activePort = null;
});

function redrawWires() {
    if (!equipmentLoaded || !wiringArea.clientWidth) return;

    updateOverlaySize();
    wiringOverlay.innerHTML = "";

    completedWires.forEach(function(portId) {
        const config = wireConnections[portId];
        const port = potentiostatContainer.querySelector("#" + portId);
        const target = cellContainer.querySelector("#" + config.target);

        if (port && target) {
            drawWire(getPoint(port), getPoint(target), config.color);
        }
    });
}

function finishWiring() {
    stage = "ocp";
    showStage("ocp");

    setupMessage.textContent = "All three wires connected successfully. Three-electrode setup is complete.";
    setupMessage.style.color = "#28734d";

    instructionText.textContent = "Three-electrode wiring completed. Click Start OCP to measure the open circuit potential.";

    experimentStatus.textContent = "OCP Measurement";
    ocpStatus.textContent = "Ready to start measurement";

    message("Three-electrode setup completed. Ready for OCP measurement.", "#28734d");

    observationContent.innerHTML = `
        <h3>Electrode Connections</h3>
        <p>Working Electrode: Mild Steel — Connected</p>
        <p>Reference Electrode: Ag/AgCl — Connected</p>
        <p>Counter Electrode: Platinum — Connected</p>
        <p>Electrolyte: 3.5% NaCl</p>
        <p>Status: Ready for OCP measurement</p>
    `;
}

function createOCPChart() {
    if (ocpChartInstance) ocpChartInstance.destroy();

    ocpChartInstance = new Chart(document.getElementById("ocpChart"), {
        type: "line",
        data: {
            labels: [],
            datasets: [{
                label: "Open Circuit Potential",
                data: [],
                borderColor: "#2878c8",
                backgroundColor: "rgba(40,120,200,0.12)",
                borderWidth: 2,
                pointRadius: 4,
                pointBackgroundColor: "#e47d37",
                tension: 0.25,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            scales: {
                x: {
                    title: {
                        display: true,
                        text: "Time (seconds)"
                    }
                },
                y: {
                    beginAtZero: false,
                    title: {
                        display: true,
                        text: "Potential (mV)"
                    }
                }
            }
        }
    });
}

function addOCPTableRow(time, potential, status) {
    const row = document.createElement("tr");

    [time.toFixed(0), potential.toFixed(2), status].forEach(function(value) {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
    });

    ocpReadingsBody.appendChild(row);
}

function createStudentOCPTable() {
    if (ocpManualEntry) return;

    ocpManualEntry = document.createElement("div");
    ocpManualEntry.className = "ocp-manual-entry";
    ocpManualEntry.hidden = true;

    ocpManualEntry.innerHTML = `
        <h3>Record Your Observation</h3>
        <p>Enter the OCP readings you recorded manually at each interval.</p>
        <table>
            <thead>
                <tr>
                    <th>Time (seconds)</th>
                    <th>Potential (mV)</th>
                </tr>
            </thead>
            <tbody>
                ${ocpIntervals.map(function(time) {
                    return `
                        <tr>
                            <td>${time}</td>
                            <td>
                                <input type="number" step="0.01" class="student-ocp-input" data-time="${time}" placeholder="Enter potential">
                            </td>
                        </tr>
                    `;
                }).join("")}
            </tbody>
        </table>
        <button type="button" id="submitOCPReadings">SUBMIT READINGS</button>
        <p id="ocpEntryFeedback">Enter all five readings to complete the observation.</p>
    `;

    studentOCPContainer.appendChild(ocpManualEntry);

    document.getElementById("submitOCPReadings").addEventListener("click", checkStudentOCPReadings);
}

function takeOCPReading(time) {
    const potential = Number(
        (-520 - 90 * (1 - Math.exp(-time / 1.1))).toFixed(2)
    );

    if (ocpInitialReading === null) ocpInitialReading = potential;

    ocpReadings.push({ time: time, potential: potential });

    ocpValue.textContent = potential.toFixed(2) + " mV";

    let readingStatus = "Collecting";

    if (ocpReadings.length === 5) {
        const values = ocpReadings.map(function(reading) {
            return reading.potential;
        });

        const range = Math.max(...values) - Math.min(...values);

        if (range <= 2) {
            ocpStableSince = 25;
            readingStatus = "Stable";
        } else {
            readingStatus = "Stabilizing";
        }
    }

    addOCPTableRow(time, potential, readingStatus);

    ocpChartInstance.data.labels.push(time);
    ocpChartInstance.data.datasets[0].data.push(potential);
    ocpChartInstance.update("none");

    ocpStatus.textContent = "Reading at " + time + " seconds recorded. Note it in your observation table.";
    ocpPopupInterval.textContent = "Reading interval: " + time + " seconds";

    ocpReadingPopup.hidden = false;
    continueOCP.textContent = time === 25 ? "FINISH MEASUREMENT" : "CONTINUE";

    instructionText.textContent = "Record the displayed OCP reading manually before proceeding to the next interval.";
}

function scheduleNextOCPReading() {
    if (ocpIntervalIndex >= ocpIntervals.length) return;

    ocpTimer = setTimeout(function() {
        ocpTimer = null;
        takeOCPReading(ocpIntervals[ocpIntervalIndex]);
    }, 5000);
}

continueOCP.addEventListener("click", function() {
    ocpReadingPopup.hidden = true;
    ocpIntervalIndex++;

    if (ocpIntervalIndex < ocpIntervals.length) {
        const nextTime = ocpIntervals[ocpIntervalIndex];

        ocpStatus.textContent = "Next reading will be recorded at " + nextTime + " seconds.";
        instructionText.textContent = "Wait for the next reading interval. Record each displayed OCP value manually.";

        scheduleNextOCPReading();
    } else {
        ocpMeasurementFinished = true;
        ocpManualEntry.hidden = false;

        stopOCP.disabled = true;
        stopOCP.textContent = "MEASUREMENT COMPLETED";

        ocpStatus.textContent = "All five readings recorded. Enter your observations below.";
        experimentStatus.textContent = "Enter OCP Observations";

        instructionText.textContent = "Enter the five OCP readings you manually recorded in the observation table.";

        ocpManualEntry.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });

        message("All five reading intervals completed. Enter your observations.", "#28734d");
    }
});

function checkStudentOCPReadings() {
    const inputs = document.querySelectorAll(".student-ocp-input");
    const feedback = document.getElementById("ocpEntryFeedback");

    let allCorrect = true;
    let allFilled = true;

    inputs.forEach(function(input) {
        const enteredValue = Number(input.value);
        const time = Number(input.dataset.time);

        const actualReading = ocpReadings.find(function(reading) {
            return reading.time === time;
        });

        input.style.border = "1px solid #b8c5d0";

        if (input.value.trim() === "") {
            allFilled = false;
            allCorrect = false;
            input.style.border = "2px solid #e53935";
            return;
        }

        if (!actualReading || !Number.isFinite(enteredValue) ||
            Math.abs(enteredValue - actualReading.potential) > 5) {
            allCorrect = false;
            input.style.border = "2px solid #e53935";
        } else {
            input.style.border = "2px solid #269653";
        }
    });

    if (!allFilled) {
        feedback.textContent = "Please enter all five potential readings.";
        feedback.style.color = "#c0392b";
        return;
    }

    if (!allCorrect) {
        feedback.textContent = "Some readings are incorrect. Check your recorded observations and try again.";
        feedback.style.color = "#c0392b";
        return;
    }

    const lastReading = ocpReadings[ocpReadings.length - 1];
    const isStable = ocpStableSince !== null;

    feedback.textContent = "All readings are correct. OCP observation completed!";
    feedback.style.color = "#28734d";

    inputs.forEach(function(input) {
        input.disabled = true;
    });

    document.getElementById("submitOCPReadings").disabled = true;

    experimentStatus.textContent = "OCP Experiment Completed";
    ocpStatus.textContent = "Student observations verified successfully.";

    instructionText.textContent = "OCP measurement and student observations completed successfully.";

    stopVoice();

    observationContent.innerHTML = `
        <h3>Open Circuit Potential Observations</h3>
        <p>Initial OCP: ${ocpInitialReading.toFixed(2)} mV</p>
        <p>Final OCP: ${lastReading.potential.toFixed(2)} mV</p>
        <p>Stabilization Time: ${isStable ? ocpStableSince + " seconds" : "Not stabilized"}</p>
        <p>Student readings: Verified</p>
        <p>Electrolyte: 3.5% NaCl</p>
    `;

    resultsContent.innerHTML = `
        <h3>Open Circuit Potential Result</h3>
        <p>Recorded OCP: ${lastReading.potential.toFixed(2)} mV</p>
        <p>Initial OCP: ${ocpInitialReading.toFixed(2)} mV</p>
        <p>Stabilization Time: ${isStable ? ocpStableSince + " seconds" : "Not stabilized"}</p>
        <p>Student observation: Successfully verified</p>
        <p>Note: This is an educational simulated measurement.</p>
    `;

    message("OCP observations verified successfully.", "#28734d");
}

createStudentOCPTable();

startOCP.addEventListener("click", function() {
    if (stage !== "ocp" || ocpTimer || ocpMeasurementFinished) return;

    ocpReadings = [];
    ocpStableSince = null;
    ocpInitialReading = null;
    ocpIntervalIndex = 0;
    ocpMeasurementFinished = false;

    ocpValue.textContent = "0.00 mV";
    ocpReadingsBody.innerHTML = "";

    ocpReadingPopup.hidden = true;
    ocpManualEntry.hidden = true;

    ocpManualEntry.querySelectorAll(".student-ocp-input").forEach(function(input) {
        input.value = "";
        input.disabled = false;
        input.style.border = "1px solid #b8c5d0";
    });

    document.getElementById("submitOCPReadings").disabled = false;
    document.getElementById("ocpEntryFeedback").textContent = "Enter all five readings to complete the observation.";

    stopOCP.disabled = true;
    stopOCP.textContent = "Record Final OCP";

    createOCPChart();

    startOCP.disabled = true;
    experimentStatus.textContent = "OCP Measurement Running";

    instructionText.textContent = "OCP measurement started. Wait for the first reading interval and record the displayed value manually.";

    ocpStatus.textContent = "Waiting for the first reading interval...";

    scheduleNextOCPReading();

    message("OCP measurement started.", "#28734d");
});

stopOCP.addEventListener("click", function() {
    if (ocpMeasurementFinished) {
        ocpManualEntry.hidden = false;
    }
});

prepareSolution.addEventListener("click", async function() {
    if (stage !== "electrolyte") return;

    stage = "electrodes";
    showStage("electrodes");

    prepareSolution.disabled = true;
    prepareSolution.textContent = "SOLUTION PREPARED";

    electrolyteMessage.textContent = "3.5% NaCl electrolyte preparation completed.";

    instructionText.textContent = "Drag each potentiostat terminal wire to its matching electrode terminal on the electrochemical cell.";

    experimentStatus.textContent = "Three-Electrode Setup";

    observationContent.innerHTML = `
        <h3>Preparation Completed</h3>
        <p>Specimen: Mild Steel</p>
        <p>Electrolyte: 3.5% NaCl</p>
        <p>Final Volume: 100 mL</p>
        <p>Status: Ready for electrode connections</p>
    `;

    message("Connect WE, RE and CE terminals.", "#28734d");

    await loadEquipment();
    requestAnimationFrame(redrawWires);
});

resetBtn.addEventListener("click", function() {
    stopVoice();

    if (emeryDragging) {
        cancelEmeryDrag();
    }

    emerySelected = false;
    emeryPaper.classList.remove("selected");
    emeryPaper.style.opacity = "";

    if (rinseTimer) {
        clearTimeout(rinseTimer);
        rinseTimer = null;
    }

    rinseRunning = false;
    specimenVisual.classList.remove("rinsing");
    steelSpecimen.style.filter = "";

    stage = "polishing";

    if (ocpTimer) {
        clearTimeout(ocpTimer);
        ocpTimer = null;
    }

    if (ocpChartInstance) {
        ocpChartInstance.destroy();
        ocpChartInstance = null;
    }

    ocpReadings = [];
    ocpStableSince = null;
    ocpInitialReading = null;
    ocpIntervalIndex = 0;
    ocpMeasurementFinished = false;

    ocpReadingPopup.hidden = true;
    ocpValue.textContent = "0.00 mV";
    ocpStatus.textContent = "Ready to start measurement";

    ocpReadingsBody.innerHTML = `
        <tr>
            <td colspan="3">Start OCP measurement to collect readings.</td>
        </tr>
    `;

    if (ocpManualEntry) {
        ocpManualEntry.hidden = true;

        ocpManualEntry.querySelectorAll(".student-ocp-input").forEach(function(input) {
            input.value = "";
            input.disabled = false;
            input.style.border = "1px solid #b8c5d0";
        });

        document.getElementById("submitOCPReadings").disabled = false;
        document.getElementById("ocpEntryFeedback").textContent = "Enter all five readings to complete the observation.";
    }

    startOCP.disabled = false;
    stopOCP.disabled = true;
    stopOCP.textContent = "Record Final OCP";

    steelSpecimen.classList.remove("polished", "prepared");
    distilledWater.classList.remove("selected");

    showStage("specimen");

    confirmDrying.disabled = true;
    prepareSolution.disabled = false;
    prepareSolution.textContent = "CONFIRM SOLUTION PREPARATION";

    polishingStatus.textContent = "○ Surface Polishing";
    cleaningStatus.textContent = "○ Distilled Water Cleaning";
    dryingStatus.textContent = "○ Air Drying";
    preparationStatus.textContent = "Pending";

    instructionText.textContent = "Polish the exposed surface of the mild steel specimen using emery paper.";

    experimentStatus.textContent = "Ready to Begin";

    electrolyteMessage.textContent = "";
    setupMessage.textContent = "";

    completedWires.clear();
    activePort = null;

    if (activeWire) {
        activeWire.remove();
        activeWire = null;
    }

    wiringOverlay.innerHTML = "";

    if (equipmentLoaded) {
        for (const portId in wireConnections) {
            const config = wireConnections[portId];

            const port = potentiostatContainer.querySelector("#" + portId);
            const portHitArea = potentiostatContainer.querySelector(
                '[data-port-hit-area="' + portId + '"]'
            );
            const target = cellContainer.querySelector("#" + config.target);

            port.classList.remove("wire-active");
            port.style.cursor = "grab";
            portHitArea.style.cursor = "grab";

            target.classList.remove("wire-connected");

            if (originalTerminalFills[config.target] !== null) {
                target.setAttribute("fill", originalTerminalFills[config.target]);
            } else {
                target.removeAttribute("fill");
            }

            const status = document.getElementById(config.status);
            if (status) status.textContent = "○ " + config.label + " Connection";
        }
    }

    observationContent.textContent = "Readings will be recorded here.";
    resultsContent.textContent = "Experimental results will appear here.";

    message("Drag emery paper onto the steel specimen.");
});

window.addEventListener("resize", redrawWires);

showStage("specimen");
instructionText.textContent = "Polish the exposed surface of the mild steel specimen using emery paper.";
experimentStatus.textContent = "Ready to Begin";

message("Drag emery paper onto the steel specimen.");

console.log("Linear Polarization Virtual Lab loaded successfully.");
