// ====================
// FUNGSI IDENTITAS MAHASISWA
// ====================

// Simpan identitas ke localStorage
document.getElementById('simpanIdentitas').addEventListener('click', function() {
    const nama = document.getElementById('nama').value.trim();
    const nim = document.getElementById('nim').value.trim();
    const universitas = document.getElementById('universitas').value.trim();
    
    if (!nama || !nim || !universitas) {
        alert('Harap lengkapi semua data identitas!');
        return;
    }
    
    // Simpan ke localStorage
    const identitas = {
        nama: nama,
        nim: nim,
        universitas: universitas,
        tanggal: new Date().toLocaleString()
    };
    
    localStorage.setItem('identitasMahasiswa', JSON.stringify(identitas));
    
    // Tampilkan identitas
    tampilkanIdentitas(identitas);
    
    // Tambahkan identitas ke hasil perhitungan
    tambahkanIdentitasKeHasil();
});

// Tampilkan identitas yang disimpan
function tampilkanIdentitas(identitas) {
    const display = document.getElementById('displayIdentitas');
    display.innerHTML = `
        <div class="identitas-info">
            <p><strong><i class="fas fa-user"></i> Nama:</strong> ${identitas.nama}</p>
            <p><strong><i class="fas fa-id-card"></i> NIM:</strong> ${identitas.nim}</p>
            <p><strong><i class="fas fa-university"></i> Universitas:</strong> ${identitas.universitas}</p>
            <p class="identitas-tanggal"><i class="far fa-clock"></i> Disimpan pada: ${identitas.tanggal}</p>
        </div>
    `;
    display.classList.add('identitas-aktif');
}

// Tambahkan identitas ke semua hasil perhitungan
function tambahkanIdentitasKeHasil() {
    const identitas = JSON.parse(localStorage.getItem('identitasMahasiswa'));
    if (!identitas) return;
    
    const headerIdentitas = `
        ===========================================
                IDENTITAS MAHASISWA
        ===========================================
        Nama        : ${identitas.nama}
        NIM         : ${identitas.nim}
        Universitas : ${identitas.universitas}
        Tanggal     : ${new Date().toLocaleString()}
        ===========================================
        
    `;
    
    // Tambahkan ke hasil Gauss-Jordan jika ada
    const gjResult = document.getElementById('gjResult');
    if (gjResult && !gjResult.textContent.includes('Hasil akan ditampilkan di sini')) {
        const currentContent = gjResult.textContent;
        gjResult.textContent = headerIdentitas + currentContent;
    }
}

// Muat identitas saat halaman dimuat
document.addEventListener('DOMContentLoaded', function() {
    const identitas = localStorage.getItem('identitasMahasiswa');
    if (identitas) {
        tampilkanIdentitas(JSON.parse(identitas));
    }
    
    // ====================
    // GAUSS-JORDAN FUNCTIONS
    // ====================
    
    // Clear matrix button
    document.getElementById('clearMatrix').addEventListener('click', function() {
        document.getElementById('matrix').value = '';
    });
    
    // Example matrix button
    document.getElementById('exampleMatrix').addEventListener('click', function() {
        const examples = [
            "2 1 5\n1 -1 1",
            "1 2 -1 8\n2 -1 1 3\n3 1 -2 1",
            "3 2 -1 10\n2 -2 4 -2\n-1 0.5 -1 0",
            "4 3 2 20\n3 2 1 13\n2 1 3 15"
        ];
        const randomExample = examples[Math.floor(Math.random() * examples.length)];
        document.getElementById('matrix').value = randomExample;
    });
    
    // Calculate Gauss-Jordan
    document.getElementById('calculateGJ').addEventListener('click', function() {
        const matrixInput = document.getElementById('matrix').value.trim();
        if (!matrixInput) {
            alert('Masukkan matriks terlebih dahulu!');
            return;
        }
        
        try {
            // Parse matrix
            const rows = matrixInput.split('\n').filter(row => row.trim() !== '');
            const matrix = rows.map(row => 
                row.trim().split(/\s+/).map(num => parseFloat(num))
            );
            
            // Check if matrix is valid
            const cols = matrix[0].length;
            const isValid = matrix.every(row => row.length === cols);
            if (!isValid) {
                throw new Error('Jumlah kolom tidak konsisten pada setiap baris');
            }
            
            // Calculate Gauss-Jordan
            const result = gaussJordan(matrix);
            displayGJResult(result);
            
            // Tambahkan identitas jika ada
            tambahkanIdentitasKeHasil();
            
        } catch (error) {
            alert('Error: ' + error.message);
            console.error(error);
        }
    });
    
    // ====================
    // RUNGE-KUTTA FUNCTIONS
    // ====================
    
    // Function examples buttons
    document.querySelectorAll('.func-example').forEach(button => {
        button.addEventListener('click', function() {
            document.getElementById('fx').value = this.getAttribute('data-func');
        });
    });
    
    // Calculate Runge-Kutta
    document.getElementById('calculateRK').addEventListener('click', function() {
        const fxStr = document.getElementById('fx').value.trim();
        const x0 = parseFloat(document.getElementById('x0').value);
        const y0 = parseFloat(document.getElementById('y0').value);
        const h = parseFloat(document.getElementById('h').value);
        const xn = parseFloat(document.getElementById('xn').value);
        
        if (!fxStr || isNaN(x0) || isNaN(y0) || isNaN(h) || isNaN(xn)) {
            alert('Harap lengkapi semua parameter!');
            return;
        }
        
        if (h <= 0) {
            alert('Step size (h) harus lebih besar dari 0!');
            return;
        }
        
        try {
            // Create function from string
            const fx = new Function('x', 'y', `return ${fxStr};`);
            
            // Calculate Runge-Kutta
            const results = rungeKutta4(fx, x0, y0, h, xn);
            displayRKResult(results);
            
        } catch (error) {
            alert('Error dalam fungsi atau perhitungan: ' + error.message);
            console.error(error);
        }
    });
});

// ====================
// GAUSS-JORDAN ALGORITHM
// ====================

function gaussJordan(matrix) {
    const n = matrix.length;
    const m = matrix[0].length;
    const steps = [];
    
    // Copy matrix
    const aug = matrix.map(row => [...row]);
    steps.push({step: "Matriks awal", matrix: JSON.parse(JSON.stringify(aug))});
    
    // Forward elimination
    for (let i = 0; i < n; i++) {
        // Find pivot
        let maxRow = i;
        for (let j = i + 1; j < n; j++) {
            if (Math.abs(aug[j][i]) > Math.abs(aug[maxRow][i])) {
                maxRow = j;
            }
        }
        
        // Swap rows if necessary
        if (maxRow !== i) {
            [aug[i], aug[maxRow]] = [aug[maxRow], aug[i]];
            steps.push({step: `Tukar baris ${i + 1} dengan baris ${maxRow + 1}`, matrix: JSON.parse(JSON.stringify(aug))});
        }
        
        // Make pivot 1
        const pivot = aug[i][i];
        if (Math.abs(pivot) < 1e-10) {
            throw new Error('Matriks singular atau tidak memiliki solusi unik');
        }
        
        for (let j = i; j < m; j++) {
            aug[i][j] /= pivot;
        }
        steps.push({step: `Bagi baris ${i + 1} dengan ${pivot.toFixed(4)}`, matrix: JSON.parse(JSON.stringify(aug))});
        
        // Eliminate other rows
        for (let j = 0; j < n; j++) {
            if (j !== i) {
                const factor = aug[j][i];
                for (let k = i; k < m; k++) {
                    aug[j][k] -= factor * aug[i][k];
                }
                steps.push({step: `Eliminasi baris ${j + 1} menggunakan baris ${i + 1}`, matrix: JSON.parse(JSON.stringify(aug))});
            }
        }
    }
    
    // Extract solution
    const solution = aug.map(row => row[m - 1]);
    
    return {
        solution: solution,
        steps: steps,
        reducedMatrix: aug
    };
}

// Display Gauss-Jordan result
function displayGJResult(result) {
    let output = 'HASIL GAUSS-JORDAN\n';
    output += '='.repeat(50) + '\n\n';
    
    // Display solution
    output += 'SOLUSI:\n';
    result.solution.forEach((value, index) => {
        output += `x${index + 1} = ${value.toFixed(6)}\n`;
    });
    
    output += '\n' + '='.repeat(50) + '\n\n';
    output += 'MATRIKS REDUKSI AKHIR:\n';
    result.reducedMatrix.forEach(row => {
        output += row.map(val => val.toFixed(4).padStart(10)).join(' ') + '\n';
    });
    
    document.getElementById('gjResult').textContent = output;
    
    // Display steps
    const stepsContainer = document.getElementById('gjSteps');
    stepsContainer.innerHTML = '<h4>Langkah-langkah Penyelesaian:</h4>';
    
    result.steps.forEach((step, index) => {
        const stepDiv = document.createElement('div');
        stepDiv.className = 'step';
        stepDiv.innerHTML = `
            <div class="step-header">Langkah ${index + 1}: ${step.step}</div>
            <div class="step-content">
                ${step.matrix.map(row => 
                    row.map(val => val.toFixed(4).padStart(8)).join(' ')
                ).join('\n')}
            </div>
        `;
        stepsContainer.appendChild(stepDiv);
    });
}

// ====================
// RUNGE-KUTTA ALGORITHM
// ====================

function rungeKutta4(f, x0, y0, h, xn) {
    const results = [];
    let x = x0;
    let y = y0;
    let iteration = 0;
    
    results.push({iteration: iteration, x: x, y: y});
    
    while (x < xn - 1e-10) {
        iteration++;
        
        const k1 = h * f(x, y);
        const k2 = h * f(x + h/2, y + k1/2);
        const k3 = h * f(x + h/2, y + k2/2);
        const k4 = h * f(x + h, y + k3);
        
        y = y + (k1 + 2*k2 + 2*k3 + k4) / 6;
        x = x + h;
        
        results.push({
            iteration: iteration,
            x: parseFloat(x.toFixed(6)),
            y: parseFloat(y.toFixed(6)),
            k1: parseFloat(k1.toFixed(6)),
            k2: