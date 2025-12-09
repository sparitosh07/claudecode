/**
 * Main Application
 * Integrates all components and handles UI interactions
 */

class FabricMeasurementApp {
    constructor() {
        // Initialize components
        this.camera = new CameraController();
        this.calibration = new CalibrationSystem();
        this.measurement = new MeasurementSystem();

        // UI elements
        this.elements = {
            startCameraBtn: document.getElementById('startCameraBtn'),
            stopCameraBtn: document.getElementById('stopCameraBtn'),
            switchCameraBtn: document.getElementById('switchCameraBtn'),
            calibrateBtn: document.getElementById('calibrateBtn'),
            measureBtn: document.getElementById('measureBtn'),
            saveBtn: document.getElementById('saveBtn'),
            exportBtn: document.getElementById('exportBtn'),
            clearBtn: document.getElementById('clearBtn'),
            statusText: document.getElementById('statusText'),
            statusIndicator: document.getElementById('statusIndicator'),
            calibrationStatus: document.getElementById('calibrationStatus'),
            referenceSize: document.getElementById('referenceSize'),
            resultsCard: document.getElementById('resultsCard'),
            lengthValue: document.getElementById('lengthValue'),
            widthValue: document.getElementById('widthValue'),
            areaValue: document.getElementById('areaValue'),
            historyList: document.getElementById('historyList')
        };

        // Initialize app
        this.init();
    }

    /**
     * Initialize application
     */
    init() {
        // Check camera support
        if (!CameraController.isCameraSupported()) {
            alert('Camera not supported in this browser. Please use a modern mobile browser.');
            return;
        }

        // Set up event listeners
        this.setupEventListeners();

        // Update status
        this.updateStatus('Camera not started', 'idle');

        // Load saved data from localStorage
        this.loadSavedData();
    }

    /**
     * Set up event listeners
     */
    setupEventListeners() {
        // Camera controls
        this.elements.startCameraBtn.addEventListener('click', () => this.handleStartCamera());
        this.elements.stopCameraBtn.addEventListener('click', () => this.handleStopCamera());
        this.elements.switchCameraBtn.addEventListener('click', () => this.handleSwitchCamera());

        // Calibration
        this.elements.calibrateBtn.addEventListener('click', () => this.handleCalibrate());

        // Measurement
        this.elements.measureBtn.addEventListener('click', () => this.handleMeasure());

        // Results actions
        this.elements.saveBtn.addEventListener('click', () => this.handleSave());
        this.elements.exportBtn.addEventListener('click', () => this.handleExport());
        this.elements.clearBtn.addEventListener('click', () => this.handleClearResults());

        // Prevent screen sleep during measurement
        this.setupWakeLock();
    }

    /**
     * Handle start camera button
     */
    async handleStartCamera() {
        this.updateStatus('Starting camera...', 'loading');
        this.elements.startCameraBtn.disabled = true;

        const success = await this.camera.startCamera();

        if (success) {
            this.updateStatus('Camera active', 'active');
            this.elements.startCameraBtn.style.display = 'none';
            this.elements.stopCameraBtn.style.display = 'block';
            this.elements.measureBtn.disabled = false;
            this.elements.calibrateBtn.disabled = false;

            // Draw crosshair
            this.camera.drawCrosshair();
        } else {
            this.updateStatus('Failed to start camera', 'error');
            this.elements.startCameraBtn.disabled = false;
        }
    }

    /**
     * Handle stop camera button
     */
    handleStopCamera() {
        this.camera.stopCamera();
        this.updateStatus('Camera stopped', 'idle');
        this.elements.startCameraBtn.style.display = 'block';
        this.elements.stopCameraBtn.style.display = 'none';
        this.elements.startCameraBtn.disabled = false;
        this.elements.measureBtn.disabled = true;
        this.elements.calibrateBtn.disabled = true;
    }

    /**
     * Handle switch camera button
     */
    async handleSwitchCamera() {
        this.updateStatus('Switching camera...', 'loading');
        const success = await this.camera.switchCamera();

        if (success) {
            this.updateStatus('Camera switched', 'active');
            this.camera.drawCrosshair();
        } else {
            this.updateStatus('Failed to switch camera', 'error');
        }
    }

    /**
     * Handle calibrate button
     */
    handleCalibrate() {
        if (!this.camera.isActive) {
            alert('Please start the camera first');
            return;
        }

        this.updateStatus('Calibrating...', 'loading');

        // Capture current frame
        const imageData = this.camera.captureFrame();

        if (!imageData) {
            this.updateStatus('Failed to capture frame', 'error');
            return;
        }

        // Get reference size from input
        const referenceSize = parseFloat(this.elements.referenceSize.value);

        if (isNaN(referenceSize) || referenceSize <= 0) {
            alert('Please enter a valid reference size');
            this.updateStatus('Calibration failed', 'error');
            return;
        }

        // Perform calibration
        const result = this.calibration.calibrate(imageData, referenceSize);

        if (result.success) {
            this.updateStatus('Calibrated', 'calibrated');
            this.elements.calibrationStatus.textContent = result.message;
            this.elements.calibrationStatus.classList.add('success');

            // Draw reference object on overlay
            if (this.calibration.referenceObject) {
                this.camera.clearOverlay();
                this.camera.drawRectangle(this.calibration.referenceObject, '#00ff00', 3);
                this.camera.drawText(
                    `Reference: ${referenceSize} mm`,
                    {
                        x: this.calibration.referenceObject.x,
                        y: this.calibration.referenceObject.y - 10
                    },
                    '#00ff00',
                    'bold 18px Arial'
                );
            }

            // Save calibration
            this.saveCalibration();

            setTimeout(() => {
                this.camera.clearOverlay();
                this.camera.drawCrosshair();
            }, 3000);
        } else {
            this.updateStatus('Camera active', 'active');
            this.elements.calibrationStatus.textContent = result.message;
            alert(result.message);
        }
    }

    /**
     * Handle measure button
     */
    handleMeasure() {
        if (!this.camera.isActive) {
            alert('Please start the camera first');
            return;
        }

        if (!this.calibration.isCalibrated) {
            alert('Please calibrate the system first');
            return;
        }

        this.updateStatus('Measuring...', 'loading');

        // Capture current frame
        const imageData = this.camera.captureFrame();

        if (!imageData) {
            this.updateStatus('Failed to capture frame', 'error');
            return;
        }

        // Get measurement mode
        const mode = document.querySelector('input[name="measureMode"]:checked').value;

        // Perform measurement
        const result = this.measurement.measureFabric(imageData, this.calibration, mode);

        if (result.success) {
            this.updateStatus('Measurement complete', 'success');
            this.displayMeasurement(result.data);

            // Draw measurement on overlay
            this.camera.clearOverlay();
            this.camera.drawRectangle(result.data.rectangle, '#00ff00', 3);

            // Draw dimension labels
            const rect = result.data.rectangle;
            this.camera.drawText(
                `Width: ${this.measurement.formatDimension(result.data.widthMM)}`,
                { x: rect.x, y: rect.y - 30 },
                '#00ff00',
                'bold 20px Arial'
            );
            this.camera.drawText(
                `Height: ${this.measurement.formatDimension(result.data.heightMM)}`,
                { x: rect.x + rect.width + 10, y: rect.y + rect.height / 2 },
                '#00ff00',
                'bold 20px Arial'
            );
        } else {
            this.updateStatus('Measurement failed', 'error');
            alert(result.message);
        }
    }

    /**
     * Display measurement results
     * @param {Object} measurement - Measurement data
     */
    displayMeasurement(measurement) {
        this.elements.resultsCard.style.display = 'block';
        this.elements.lengthValue.textContent = this.measurement.formatDimension(measurement.heightMM);
        this.elements.widthValue.textContent = this.measurement.formatDimension(measurement.widthMM);
        this.elements.areaValue.textContent = this.measurement.formatArea(measurement.areaMM2);
    }

    /**
     * Handle save button
     */
    handleSave() {
        const current = this.measurement.getCurrentMeasurement();

        if (!current) {
            alert('No measurement to save');
            return;
        }

        // Save to localStorage
        this.saveMeasurements();

        // Update history display
        this.updateHistoryDisplay();

        alert('Measurement saved successfully!');
    }

    /**
     * Handle export button
     */
    handleExport() {
        if (this.measurement.getAllMeasurements().length === 0) {
            alert('No measurements to export');
            return;
        }

        // Show export options
        const format = confirm('Export as CSV? (Cancel for JSON)');

        if (format) {
            this.measurement.downloadCSV();
        } else {
            this.measurement.downloadJSON();
        }
    }

    /**
     * Handle clear results button
     */
    handleClearResults() {
        this.elements.resultsCard.style.display = 'none';
        this.camera.clearOverlay();
        this.camera.drawCrosshair();
    }

    /**
     * Update status display
     * @param {string} text - Status text
     * @param {string} state - State ('idle', 'active', 'loading', 'success', 'error', 'calibrated')
     */
    updateStatus(text, state) {
        this.elements.statusText.textContent = text;
        this.elements.statusIndicator.className = 'status-indicator';

        if (state === 'active' || state === 'success') {
            this.elements.statusIndicator.classList.add('active');
        } else if (state === 'calibrated') {
            this.elements.statusIndicator.classList.add('calibrated');
        }
    }

    /**
     * Update history display
     */
    updateHistoryDisplay() {
        const measurements = this.measurement.getAllMeasurements();
        const historyList = this.elements.historyList;

        if (measurements.length === 0) {
            historyList.innerHTML = '<p class="empty-state">No measurements yet</p>';
            return;
        }

        historyList.innerHTML = '';

        measurements.reverse().forEach(m => {
            const formatted = this.measurement.formatMeasurement(m);
            const item = document.createElement('div');
            item.className = 'history-item';
            item.innerHTML = `
                <div class="history-item-header">
                    <span>#${m.id}</span>
                    <span>${formatted.timestamp}</span>
                </div>
                <div class="history-item-data">
                    Width: ${formatted.width} | Height: ${formatted.height} | Area: ${formatted.area}
                </div>
            `;
            historyList.appendChild(item);
        });
    }

    /**
     * Save measurements to localStorage
     */
    saveMeasurements() {
        try {
            const data = this.measurement.exportToJSON();
            localStorage.setItem('fabricMeasurements', data);
        } catch (error) {
            console.error('Failed to save measurements:', error);
        }
    }

    /**
     * Save calibration to localStorage
     */
    saveCalibration() {
        try {
            const data = this.calibration.exportCalibration();
            localStorage.setItem('fabricCalibration', data);
        } catch (error) {
            console.error('Failed to save calibration:', error);
        }
    }

    /**
     * Load saved data from localStorage
     */
    loadSavedData() {
        try {
            // Load measurements
            const measurementsData = localStorage.getItem('fabricMeasurements');
            if (measurementsData) {
                this.measurement.importFromJSON(measurementsData);
                this.updateHistoryDisplay();
            }

            // Load calibration
            const calibrationData = localStorage.getItem('fabricCalibration');
            if (calibrationData) {
                const result = this.calibration.importCalibration(calibrationData);
                if (result.success && this.calibration.isCalibrated) {
                    this.elements.calibrationStatus.textContent =
                        `Loaded: ${this.calibration.pixelsPerMM.toFixed(4)} px/mm`;
                    this.elements.calibrationStatus.classList.add('success');
                }
            }
        } catch (error) {
            console.error('Failed to load saved data:', error);
        }
    }

    /**
     * Set up wake lock to prevent screen from sleeping
     */
    async setupWakeLock() {
        if ('wakeLock' in navigator) {
            try {
                // Wake lock will be requested when camera starts
                document.addEventListener('visibilitychange', async () => {
                    if (document.visibilityState === 'visible' && this.camera.isActive) {
                        // Reacquire wake lock when page becomes visible again
                    }
                });
            } catch (err) {
                console.log('Wake Lock not supported:', err);
            }
        }
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new FabricMeasurementApp();
});
