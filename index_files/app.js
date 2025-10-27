// Data
const sampleCourses = [
  { code: 'CS301', name: 'Data Structures', students: 45 },
  { code: 'CS402', name: 'Blockchain Technology', students: 38 },
  { code: 'CS505', name: 'Mobile App Development', students: 42 }
];

const sampleAttendanceHistory = [
  { date: '2025-10-27', course: 'CS301 - Data Structures', time: '09:15 AM', status: 'Present', tx_hash: '0x7d4a8f92bc3e4d1a5f6e8b9c2d3a4f5e6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e' },
  { date: '2025-10-26', course: 'CS402 - Blockchain Technology', time: '11:30 AM', status: 'Present', tx_hash: '0x9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c' },
  { date: '2025-10-25', course: 'CS505 - Mobile App Development', time: '02:45 PM', status: 'Present', tx_hash: '0x3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e' },
  { date: '2025-10-24', course: 'CS301 - Data Structures', time: '09:15 AM', status: 'Present', tx_hash: '0x5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c' },
  { date: '2025-10-23', course: 'CS402 - Blockchain Technology', time: '11:30 AM', status: 'Present', tx_hash: '0x8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f' }
];

const securityScenarios = [
  {
    type: 'QR Code Sharing',
    icon: '📱',
    attack: 'Student shares QR code screenshot',
    defenses: ['30-second QR expiration', 'Unique cryptographic nonce', 'GPS location verification', 'Bluetooth beacon check', 'Biometric authentication']
  },
  {
    type: 'Friend Proxy',
    icon: '👥',
    attack: 'Friend on campus marks attendance',
    defenses: ['Device binding validation', 'Biometric verification', 'Device fingerprint match', 'Optional photo challenge']
  },
  {
    type: 'GPS Spoofing',
    icon: '🗺️',
    attack: 'Fake GPS or VPN usage',
    defenses: ['BLE beacon triangulation', 'GPS geofencing', 'Mock location detection', 'WiFi verification']
  },
  {
    type: 'Device Sharing',
    icon: '📲',
    attack: 'Multiple students one device',
    defenses: ['Device registration required', 'Root detection', 'Multiple login detection', 'Device hash validation']
  },
  {
    type: 'Replay Attack',
    icon: '🔄',
    attack: 'Reusing old attendance data',
    defenses: ['Cryptographic nonce', 'Timestamp validation', 'Session-based tokens', 'Blockchain immutability']
  }
];

const blockchainRecords = [
  { student_id: 'STU****4521', timestamp: '2025-10-27 09:15:32', tx_hash: '0x7d4a8f92bc3e4d1a5f6e8b9c2d3a4f5e6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e', block: 15847563, status: 'Confirmed', gas_used: '42,156' },
  { student_id: 'STU****7832', timestamp: '2025-10-27 09:15:45', tx_hash: '0x2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b', block: 15847564, status: 'Confirmed', gas_used: '42,089' },
  { student_id: 'STU****2109', timestamp: '2025-10-27 09:16:03', tx_hash: '0x4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d', block: 15847565, status: 'Confirmed', gas_used: '41,973' }
];

const studentNames = [
  'Alex Chen', 'Priya Sharma', 'Michael Johnson', 'Sarah Williams', 'Raj Patel',
  'Emily Davis', 'Kevin Liu', 'Ananya Reddy', 'James Brown', 'Sophia Garcia',
  'David Kim', 'Maya Singh', 'Robert Taylor', 'Jessica Lee', 'Mohammed Ali'
];

// State
let currentPage = 'homePage';
let activeSession = null;
let qrTimer = null;
let sessionTimer = null;
let studentCountInterval = null;
let attendanceChart = null;

// Navigation
function navigateTo(pageId) {
  document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
  document.getElementById(pageId).classList.add('active');
  currentPage = pageId;
  
  if (pageId === 'studentPage') {
    initStudentDashboard();
  } else if (pageId === 'adminPage') {
    initAdminDashboard();
  } else if (pageId === 'securityPage') {
    initSecurityPage();
  }
}

// Student Dashboard
function initStudentDashboard() {
  const tbody = document.getElementById('studentAttendanceHistory');
  tbody.innerHTML = '';
  
  sampleAttendanceHistory.forEach(record => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${record.date}</td>
      <td>${record.course}</td>
      <td>${record.time}</td>
      <td><span class="status-badge status-success">✓ ${record.status}</span></td>
      <td><a class="tx-link" onclick="showBlockchainModal('${record.tx_hash}', '${record.date} ${record.time}')" title="View on Explorer">${record.tx_hash.substring(0, 16)}...</a></td>
    `;
    tbody.appendChild(row);
  });
}

function startQRScan() {
  const overlay = document.getElementById('qrScanOverlay');
  overlay.classList.add('active');
  
  // Reset validation steps
  document.querySelectorAll('.validation-step').forEach(step => {
    step.classList.remove('success');
    step.classList.add('pending');
    step.querySelector('.validation-icon').textContent = '⏳';
  });
  
  document.getElementById('successMessage').classList.add('hidden');
  
  // Simulate validation steps
  const steps = ['qr', 'biometric', 'location', 'ble', 'device'];
  let currentStep = 0;
  
  const validateStep = () => {
    if (currentStep < steps.length) {
      const step = document.querySelector(`[data-step="${steps[currentStep]}"]`);
      step.classList.remove('pending');
      step.classList.add('success');
      step.querySelector('.validation-icon').textContent = '✓';
      currentStep++;
      setTimeout(validateStep, 800);
    } else {
      // All steps complete
      setTimeout(() => {
        const txHash = generateTxHash();
        document.getElementById('txHash').textContent = txHash.substring(0, 20) + '...';
        document.getElementById('successMessage').classList.remove('hidden');
        
        setTimeout(() => {
          overlay.classList.remove('active');
          showToast('Attendance marked successfully!');
        }, 3000);
      }, 500);
    }
  };
  
  setTimeout(validateStep, 1000);
}

// Admin Dashboard
function initAdminDashboard() {
  // Update slider display
  const slider = document.getElementById('durationSlider');
  const durationValue = document.getElementById('durationValue');
  slider.addEventListener('input', (e) => {
    durationValue.textContent = e.target.value;
  });
  
  // Populate blockchain records
  const tbody = document.getElementById('blockchainRecords');
  tbody.innerHTML = '';
  
  blockchainRecords.forEach(record => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${record.student_id}</td>
      <td>${record.timestamp}</td>
      <td><a class="tx-link" onclick="showBlockchainModal('${record.tx_hash}', '${record.timestamp}', ${record.block}, '${record.gas_used}')">${record.tx_hash.substring(0, 16)}...</a></td>
      <td><span class="status-badge status-success">✓ ${record.status}</span></td>
      <td><button class="btn btn-primary" style="padding: 4px 12px; font-size: 12px;" onclick="showBlockchainModal('${record.tx_hash}', '${record.timestamp}', ${record.block}, '${record.gas_used}')">Verify</button></td>
    `;
    tbody.appendChild(row);
  });
  
  // Initialize chart
  initAttendanceChart();
}

function initAttendanceChart() {
  const ctx = document.getElementById('attendanceChart');
  
  if (attendanceChart) {
    attendanceChart.destroy();
  }
  
  attendanceChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['CS301', 'CS402', 'CS505'],
      datasets: [{
        label: 'Attendance %',
        data: [93, 92, 95],
        backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          ticks: {
            callback: function(value) {
              return value + '%';
            }
          }
        }
      }
    }
  });
}

function startSession() {
  const courseSelect = document.getElementById('courseSelect');
  const course = courseSelect.options[courseSelect.selectedIndex].text;
  const duration = document.getElementById('durationSlider').value;
  
  activeSession = {
    id: 'SES-' + Date.now(),
    course: course,
    duration: duration,
    startTime: new Date(),
    students: 0
  };
  
  document.getElementById('sessionId').textContent = activeSession.id;
  document.getElementById('sessionCourse').textContent = activeSession.course;
  document.getElementById('studentCount').textContent = '0';
  document.getElementById('attendanceStream').innerHTML = '';
  
  const overlay = document.getElementById('sessionOverlay');
  overlay.classList.add('active');
  
  // Start QR code generation
  startQRGeneration();
  
  // Simulate students joining
  startStudentSimulation();
  
  showToast('Attendance session started!');
}

function startQRGeneration() {
  const canvas = document.getElementById('qrCodeCanvas');
  const ctx = canvas.getContext('2d');
  canvas.width = 250;
  canvas.height = 250;
  
  let timeRemaining = 30;
  
  const generateQR = () => {
    // Clear canvas
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 250, 250);
    
    // Draw simple QR-like pattern
    ctx.fillStyle = '#000000';
    const blockSize = 10;
    for (let i = 0; i < 25; i++) {
      for (let j = 0; j < 25; j++) {
        if (Math.random() > 0.5) {
          ctx.fillRect(i * blockSize, j * blockSize, blockSize - 1, blockSize - 1);
        }
      }
    }
    
    // Reset timer
    timeRemaining = 30;
    updateQRTimer();
  };
  
  const updateQRTimer = () => {
    document.getElementById('qrTimerText').textContent = timeRemaining + 's';
    const progress = (timeRemaining / 30) * 100;
    document.getElementById('qrTimerProgress').style.width = progress + '%';
    
    if (timeRemaining > 0) {
      timeRemaining--;
      qrTimer = setTimeout(updateQRTimer, 1000);
    } else {
      generateQR();
    }
  };
  
  generateQR();
  
  // Regenerate QR every 30 seconds
  sessionTimer = setInterval(generateQR, 30000);
}

function startStudentSimulation() {
  let count = 0;
  const maxStudents = 15;
  
  studentCountInterval = setInterval(() => {
    if (count < maxStudents) {
      count++;
      document.getElementById('studentCount').textContent = count;
      
      // Add to stream
      const stream = document.getElementById('attendanceStream');
      const entry = document.createElement('div');
      entry.className = 'attendance-entry';
      const now = new Date();
      const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      entry.innerHTML = `
        <span class="entry-icon">✓</span>
        <span class="entry-name">${studentNames[count - 1]}</span>
        <span class="entry-time">${time}</span>
      `;
      stream.insertBefore(entry, stream.firstChild);
    }
  }, Math.random() * 3000 + 2000);
}

function closeSession() {
  const overlay = document.getElementById('sessionOverlay');
  overlay.classList.remove('active');
  
  if (qrTimer) clearTimeout(qrTimer);
  if (sessionTimer) clearInterval(sessionTimer);
  if (studentCountInterval) clearInterval(studentCountInterval);
  
  activeSession = null;
  showToast('Session ended');
}

// Security Page
function initSecurityPage() {
  const container = document.getElementById('securityScenarios');
  container.innerHTML = '';
  
  securityScenarios.forEach((scenario, index) => {
    const card = document.createElement('div');
    card.className = 'scenario-card';
    card.innerHTML = `
      <div class="scenario-header">
        <div class="scenario-title">
          <div class="scenario-icon">${scenario.icon}</div>
          <h3>${scenario.type}</h3>
        </div>
      </div>
      <div class="scenario-body">
        <div class="attack-description">
          <strong>Attack Scenario:</strong>
          ${scenario.attack}
        </div>
        <div class="defenses-list">
          <h4>🛡️ Defense Mechanisms:</h4>
          ${scenario.defenses.map(defense => `<div class="defense-item">${defense}</div>`).join('')}
        </div>
        <div class="demo-area">
          <button class="btn btn-primary" onclick="simulateAttack(${index})">🎯 Try Attack (Demo)</button>
          <div class="demo-steps" id="demoSteps${index}" style="display: none; margin-top: 20px;">
            <div class="demo-step" id="step${index}-1">
              <span class="step-icon">⏳</span>
              <span>Initiating attack...</span>
            </div>
            <div class="demo-step" id="step${index}-2">
              <span class="step-icon">⏳</span>
              <span>System detecting threat...</span>
            </div>
            <div class="demo-step" id="step${index}-3">
              <span class="step-icon">⏳</span>
              <span>Applying defense layers...</span>
            </div>
            <div class="demo-step" id="step${index}-4">
              <span class="step-icon">⏳</span>
              <span>Verifying security measures...</span>
            </div>
            <div class="demo-step" id="step${index}-5">
              <span class="step-icon">⏳</span>
              <span>Attack blocked!</span>
            </div>
          </div>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

function simulateAttack(scenarioIndex) {
  const stepsContainer = document.getElementById(`demoSteps${scenarioIndex}`);
  stepsContainer.style.display = 'block';
  
  // Reset all steps
  for (let i = 1; i <= 5; i++) {
    const step = document.getElementById(`step${scenarioIndex}-${i}`);
    step.classList.remove('active', 'blocked', 'success');
    step.querySelector('.step-icon').textContent = '⏳';
  }
  
  let currentStep = 1;
  
  const processStep = () => {
    if (currentStep <= 5) {
      const step = document.getElementById(`step${scenarioIndex}-${currentStep}`);
      
      if (currentStep < 5) {
        step.classList.add('active');
        step.querySelector('.step-icon').textContent = '🔄';
      } else {
        step.classList.add('blocked');
        step.querySelector('.step-icon').textContent = '🚫';
      }
      
      currentStep++;
      setTimeout(processStep, 800);
    } else {
      showToast('Attack successfully blocked!');
    }
  };
  
  setTimeout(processStep, 500);
}

// Blockchain Modal
function showBlockchainModal(txHash, timestamp, block, gasUsed) {
  const modal = document.getElementById('blockchainModal');
  
  document.getElementById('blockNumber').textContent = block || '15847563';
  document.getElementById('modalTxHash').textContent = txHash;
  document.getElementById('txTimestamp').textContent = timestamp;
  document.getElementById('studentAddress').textContent = '0x' + generateRandomHex(40);
  document.getElementById('gasUsed').textContent = gasUsed || '42,156';
  
  modal.classList.add('active');
}

function closeBlockchainModal() {
  document.getElementById('blockchainModal').classList.remove('active');
}

// Utility Functions
function generateTxHash() {
  return '0x' + generateRandomHex(64);
}

function generateRandomHex(length) {
  let result = '';
  const characters = '0123456789abcdef';
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
  // Initialize home page by default
  navigateTo('homePage');
  
  // Close overlays on background click
  document.querySelectorAll('.overlay, .modal').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.classList.remove('active');
        if (overlay.id === 'sessionOverlay') {
          closeSession();
        }
      }
    });
  });
});