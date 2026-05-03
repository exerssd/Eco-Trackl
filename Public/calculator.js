// Carbon Calculator Logic with Server-Side Calculation
document.addEventListener('DOMContentLoaded', function() {
    const DAILY_LIMIT = 15; // kg CO2e

    // Get DOM elements
    const distanceInput = document.getElementById('distance');
    const acHoursInput = document.getElementById('acHours');
    const laptopHoursInput = document.getElementById('laptopHours');
    const vehicleTypeInput = document.getElementById('vehicleType');
    const vehicleBtns = document.querySelectorAll('.vehicle-btn');
    const calculateBtn = document.querySelector('.btn-calculate');
    const resetBtn = document.querySelector('.btn-reset');
    const co2ValueDisplay = document.getElementById('co2Value');
    const statusDisplay = document.getElementById('status');
    const transportValueDisplay = document.getElementById('transportValue');
    const energyValueDisplay = document.getElementById('energyValue');
    const ecoTipDisplay = document.getElementById('ecoTip');
    const errorMessageDiv = document.getElementById('error-message');

    // Vehicle button click handlers
    vehicleBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            vehicleBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            vehicleTypeInput.value = this.getAttribute('data-vehicle');
        });
    });

    // Calculate button handler
    calculateBtn.addEventListener('click', sendCalculationToServer);

    // Reset button handler
    resetBtn.addEventListener('click', function() {
        distanceInput.value = '';
        acHoursInput.value = '0';
        laptopHoursInput.value = '0';
        vehicleBtns.forEach(b => b.classList.remove('active'));
        vehicleBtns[0].classList.add('active');
        vehicleTypeInput.value = 'motor';
        co2ValueDisplay.textContent = '0';
        statusDisplay.textContent = 'Good';
        statusDisplay.className = 'stat-value status';
        transportValueDisplay.textContent = '0 kg';
        energyValueDisplay.textContent = '0 kg';
        ecoTipDisplay.textContent = 'Enter your data to receive personalized sustainability tips.';
        hideErrorMessage();
    });

    // Function to send calculation to server
    async function sendCalculationToServer() {
        // Clear previous error messages
        hideErrorMessage();

        // Get input values
        const distance = parseFloat(distanceInput.value);
        const acHours = parseFloat(acHoursInput.value) || 0;
        const laptopHours = parseFloat(laptopHoursInput.value) || 0;
        const vehicleType = vehicleTypeInput.value;

        // Prepare request payload
        const payload = {
            jarak: distance,
            kendaraan: vehicleType,
            durasi_ac: acHours,
            durasi_laptop: laptopHours
        };

        try {
            // Send POST request to server
            const response = await fetch('/calculate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            // Parse response
            const data = await response.json();

            // Handle error response
            if (!response.ok || !data.success) {
                showErrorMessage(data.error || 'Terjadi kesalahan saat menghitung emisi');
                return;
            }

            // Handle success response
            handleSuccessfulCalculation(data.data);

        } catch (error) {
            console.error('Error:', error);
            showErrorMessage('Gagal menghubungi server. Pastikan server sedang berjalan.');
        }
    }

    // Function to handle successful calculation
    function handleSuccessfulCalculation(resultData) {
        // Update display values
        co2ValueDisplay.textContent = resultData.totalEmisi.toFixed(2);
        transportValueDisplay.textContent = resultData.breakdown.transport.toFixed(2) + ' kg';
        energyValueDisplay.textContent = resultData.breakdown.energy.toFixed(2) + ' kg';

        // Update status with appropriate styling
        updateStatusDisplay(resultData.status);

        // Update eco tip
        ecoTipDisplay.textContent = resultData.ecoTip;

        // Scroll to results section
        setTimeout(() => {
            document.querySelector('.calculator-results').scrollIntoView({ behavior: 'smooth' });
        }, 300);
    }

    // Function to update status display
    function updateStatusDisplay(status) {
        let className = 'stat-value status';
        
        if (status === 'High') {
            className += ' danger';
        } else if (status === 'Warning') {
            className += ' warning';
        }

        statusDisplay.textContent = status;
        statusDisplay.className = className;
    }

    // Function to show error message
    function showErrorMessage(message) {
        errorMessageDiv.textContent = message;
        errorMessageDiv.style.display = 'flex';
        errorMessageDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // Function to hide error message
    function hideErrorMessage() {
        errorMessageDiv.style.display = 'none';
        errorMessageDiv.textContent = '';
    }

    // Initialize with first vehicle selected
    vehicleBtns[0].classList.add('active');
});
