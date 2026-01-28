
let activeInputField = null;

// Track which input field is active
document.addEventListener('DOMContentLoaded', function () {
    const inputs = document.querySelectorAll('input[type="text"]');
    inputs.forEach(input => {
        input.addEventListener('focus', function () {
            activeInputField = this;
            updateActiveInputIndicator();
        });
    });
});

function updateActiveInputIndicator() {
    const indicators = document.querySelectorAll('.active-input-indicator');
    indicators.forEach(indicator => {
        if (activeInputField) {
            const label = activeInputField.previousElementSibling.textContent;
            indicator.textContent = `Active field: ${label}`;
            indicator.style.background = '#dbeafe';
        } else {
            indicator.textContent = 'Click on an input field above, then use the keyboard below';
            indicator.style.background = '#f1f5f9';
        }
    });
}

function addToInput(char) {
    if (!activeInputField) {
        alert('Please click on an input field first!');
        return;
    }
    activeInputField.value += char;
    activeInputField.focus();
}

function backspaceInput() {
    if (!activeInputField) {
        alert('Please click on an input field first!');
        return;
    }
    activeInputField.value = activeInputField.value.slice(0, -1);
    activeInputField.focus();
}

function clearCurrentInput() {
    if (!activeInputField) {
        alert('Please click on an input field first!');
        return;
    }
    activeInputField.value = '';
    activeInputField.focus();
}

function switchTab(tabName) {
    // Update tabs
    document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

    event.target.classList.add('active');
    document.getElementById(tabName).classList.add('active');

    activeInputField = null;
    updateActiveInputIndicator();
    clearResults();
}

function parseSet(input) {
    if (!input.trim()) return new Set();
    return new Set(input.split(',').map(x => x.trim()).filter(x => x !== ''));
}

function setToString(set) {
    if (set.size === 0) return '∅';
    return '{' + Array.from(set).sort().join(', ') + '}';
}

function union(setA, setB) {
    return new Set([...setA, ...setB]);
}

function intersection(setA, setB) {
    return new Set([...setA].filter(x => setB.has(x)));
}

function difference(setA, setB) {
    return new Set([...setA].filter(x => !setB.has(x)));
}

function complement(setA, universal) {
    return new Set([...universal].filter(x => !setA.has(x)));
}

function symmetricDifference(setA, setB) {
    return union(difference(setA, setB), difference(setB, setA));
}

function clearResults() {
    document.getElementById('results2').innerHTML = '';
    document.getElementById('results3').innerHTML = '';
    document.getElementById('venn2').innerHTML = '';
    document.getElementById('venn3').innerHTML = '';
}

function displayResult(label, value) {
    return `
                <div class="result-item">
                    <div class="result-label">${label}</div>
                    <div class="result-value">${value}</div>
                </div>
            `;
}

function calculate2Sets() {
    const A = parseSet(document.getElementById('setA2').value);
    const B = parseSet(document.getElementById('setB2').value);
    let U = parseSet(document.getElementById('setU2').value);

    if (U.size === 0) {
        U = union(A, B);
    }

    let results = '';
    results += displayResult('Set A', setToString(A));
    results += displayResult('Set B', setToString(B));
    results += displayResult('Universal Set U', setToString(U));
    results += displayResult('A ∪ B (Union)', setToString(union(A, B)));
    results += displayResult('A ∩ B (Intersection)', setToString(intersection(A, B)));
    results += displayResult('A - B (Difference)', setToString(difference(A, B)));
    results += displayResult('B - A (Difference)', setToString(difference(B, A)));
    results += displayResult('A\' (Complement of A)', setToString(complement(A, U)));
    results += displayResult('B\' (Complement of B)', setToString(complement(B, U)));
    results += displayResult('A ⊕ B (Symmetric Difference)', setToString(symmetricDifference(A, B)));

    document.getElementById('results2').innerHTML = results;
    drawVenn2(A, B, U);
}

function calculate3Sets() {
    const A = parseSet(document.getElementById('setA3').value);
    const B = parseSet(document.getElementById('setB3').value);
    const C = parseSet(document.getElementById('setC3').value);
    let U = parseSet(document.getElementById('setU3').value);

    if (U.size === 0) {
        U = union(union(A, B), C);
    }

    let results = '';
    results += displayResult('Set A', setToString(A));
    results += displayResult('Set B', setToString(B));
    results += displayResult('Set C', setToString(C));
    results += displayResult('Universal Set U', setToString(U));
    results += displayResult('A ∪ B ∪ C (Union)', setToString(union(union(A, B), C)));
    results += displayResult('A ∩ B ∩ C (Intersection)', setToString(intersection(intersection(A, B), C)));
    results += displayResult('A ∩ B', setToString(intersection(A, B)));
    results += displayResult('A ∩ C', setToString(intersection(A, C)));
    results += displayResult('B ∩ C', setToString(intersection(B, C)));
    results += displayResult('A - B', setToString(difference(A, B)));
    results += displayResult('B - A', setToString(difference(B, A)));
    results += displayResult('A\' (Complement of A)', setToString(complement(A, U)));
    results += displayResult('B\' (Complement of B)', setToString(complement(B, U)));
    results += displayResult('C\' (Complement of C)', setToString(complement(C, U)));

    document.getElementById('results3').innerHTML = results;
    drawVenn3(A, B, C, U);
}

function drawVenn2(A, B, U) {
    const width = 600;
    const height = 400;
    const radius = 120;
    const centerY = height / 2;
    const centerX1 = width / 2 - 60;
    const centerX2 = width / 2 + 60;

    // Calculate regions
    const onlyA = difference(A, B);
    const onlyB = difference(B, A);
    const both = intersection(A, B);
    const outside = difference(U, union(A, B));

    let svg = `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`;

    // Draw circles
    svg += `<circle cx="${centerX1}" cy="${centerY}" r="${radius}" class="circle"/>`;
    svg += `<circle cx="${centerX2}" cy="${centerY}" r="${radius}" class="circle"/>`;

    // Draw rectangle for universal set
    svg += `<rect x="50" y="50" width="${width - 100}" height="${height - 100}" fill="none" stroke="#000" stroke-width="2"/>`;

    // Labels for sets
    svg += `<text x="${centerX1 - 80}" y="${centerY - 140}" class="set-label">A</text>`;
    svg += `<text x="${centerX2 + 80}" y="${centerY - 140}" class="set-label">B</text>`;
    svg += `<text x="60" y="70" class="universe-label">U</text>`;

    // Display elements in regions
    svg += `<text x="${centerX1 - 40}" y="${centerY}" class="element-text">${setToString(onlyA)}</text>`;
    svg += `<text x="${centerX2 + 40}" y="${centerY}" class="element-text">${setToString(onlyB)}</text>`;
    svg += `<text x="${width / 2}" y="${centerY}" class="element-text">${setToString(both)}</text>`;
    svg += `<text x="60" y="${height - 60}" class="element-text">${setToString(outside)}</text>`;

    svg += '</svg>';

    document.getElementById('venn2').innerHTML = svg;
}

function drawVenn3(A, B, C, U) {
    const width = 700;
    const height = 500;
    const radius = 130;
    const centerY = height / 2 + 20;
    const centerX = width / 2;

    // Circle centers for 3-set Venn
    const cx1 = centerX - 50;
    const cy1 = centerY - 40;
    const cx2 = centerX + 50;
    const cy2 = centerY - 40;
    const cx3 = centerX;
    const cy3 = centerY + 60;

    // Calculate all 8 regions
    const ABC = intersection(intersection(A, B), C);
    const AB_notC = difference(intersection(A, B), C);
    const AC_notB = difference(intersection(A, C), B);
    const BC_notA = difference(intersection(B, C), A);
    const A_only = difference(difference(A, B), C);
    const B_only = difference(difference(B, A), C);
    const C_only = difference(difference(C, A), B);
    const outside = difference(U, union(union(A, B), C));

    let svg = `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`;

    // Draw rectangle for universal set
    svg += `<rect x="50" y="50" width="${width - 100}" height="${height - 100}" fill="none" stroke="#000" stroke-width="2"/>`;

    // Draw circles
    svg += `<circle cx="${cx1}" cy="${cy1}" r="${radius}" class="circle"/>`;
    svg += `<circle cx="${cx2}" cy="${cy2}" r="${radius}" class="circle"/>`;
    svg += `<circle cx="${cx3}" cy="${cy3}" r="${radius}" class="circle"/>`;

    // Labels for sets
    svg += `<text x="${cx1 - 100}" y="${cy1 - 120}" class="set-label">A</text>`;
    svg += `<text x="${cx2 + 100}" y="${cy2 - 120}" class="set-label">B</text>`;
    svg += `<text x="${cx3}" y="${cy3 + 150}" class="set-label">C</text>`;
    svg += `<text x="60" y="70" class="universe-label">U</text>`;

    // Display elements in regions
    svg += `<text x="${cx1 - 60}" y="${cy1 - 30}" class="element-text">${setToString(A_only)}</text>`;
    svg += `<text x="${cx2 + 60}" y="${cy2 - 30}" class="element-text">${setToString(B_only)}</text>`;
    svg += `<text x="${cx3}" y="${cy3 + 80}" class="element-text">${setToString(C_only)}</text>`;
    svg += `<text x="${centerX}" y="${centerY - 60}" class="element-text">${setToString(AB_notC)}</text>`;
    svg += `<text x="${cx1 - 20}" y="${cy3 + 20}" class="element-text">${setToString(AC_notB)}</text>`;
    svg += `<text x="${cx2 + 20}" y="${cy3 + 20}" class="element-text">${setToString(BC_notA)}</text>`;
    svg += `<text x="${centerX}" y="${centerY + 10}" class="element-text">${setToString(ABC)}</text>`;
    svg += `<text x="70" y="${height - 70}" class="element-text">${setToString(outside)}</text>`;

    svg += '</svg>';

    document.getElementById('venn3').innerHTML = svg;
}
