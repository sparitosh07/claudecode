/**
 * Measurement System
 * Handles fabric dimension measurements and calculations
 */

class MeasurementSystem {
    constructor() {
        this.measurements = [];
        this.currentMeasurement = null;
    }

    /**
     * Measure fabric dimensions from image
     * @param {ImageData} imageData - Image containing fabric
     * @param {CalibrationSystem} calibration - Calibration system instance
     * @param {string} mode - Measurement mode ('auto' or 'manual')
     * @returns {Object} Measurement result
     */
    measureFabric(imageData, calibration, mode = 'auto') {
        if (!calibration.isCalibrated) {
            return {
                success: false,
                message: 'System not calibrated. Please calibrate first.'
            };
        }

        if (mode === 'auto') {
            return this.autoMeasure(imageData, calibration);
        } else {
            return this.manualMeasure(imageData, calibration);
        }
    }

    /**
     * Automatic fabric measurement using edge detection
     * @param {ImageData} imageData - Image data
     * @param {CalibrationSystem} calibration - Calibration system
     * @returns {Object} Measurement result
     */
    autoMeasure(imageData, calibration) {
        const imageProcessor = new ImageProcessor();

        // Detect fabric edges
        const detection = imageProcessor.detectFabricEdges(imageData);

        if (!detection.rectangle) {
            return {
                success: false,
                message: 'Could not detect fabric edges. Ensure fabric is clearly visible and well-lit.'
            };
        }

        const rect = detection.rectangle;

        // Convert pixel measurements to millimeters
        const widthMM = calibration.pixelsToMM(rect.width);
        const heightMM = calibration.pixelsToMM(rect.height);
        const areaMM2 = widthMM * heightMM;

        // Create measurement record
        const measurement = {
            id: Date.now(),
            timestamp: new Date().toISOString(),
            mode: 'auto',
            widthMM: widthMM,
            heightMM: heightMM,
            areaMM2: areaMM2,
            widthPixels: rect.width,
            heightPixels: rect.height,
            rectangle: rect,
            calibrationPPM: calibration.pixelsPerMM
        };

        this.currentMeasurement = measurement;
        this.measurements.push(measurement);

        return {
            success: true,
            message: 'Measurement completed successfully',
            data: measurement
        };
    }

    /**
     * Manual measurement (for future implementation with user-drawn boundaries)
     * @param {ImageData} imageData - Image data
     * @param {CalibrationSystem} calibration - Calibration system
     * @returns {Object} Measurement result
     */
    manualMeasure(imageData, calibration) {
        // For now, return a message indicating this feature is coming
        return {
            success: false,
            message: 'Manual measurement mode coming soon. Please use auto-detect mode.'
        };
    }

    /**
     * Get current measurement
     * @returns {Object} Current measurement data
     */
    getCurrentMeasurement() {
        return this.currentMeasurement;
    }

    /**
     * Get all measurements
     * @returns {Array} Array of measurement records
     */
    getAllMeasurements() {
        return this.measurements;
    }

    /**
     * Get measurement by ID
     * @param {number} id - Measurement ID
     * @returns {Object} Measurement record
     */
    getMeasurementById(id) {
        return this.measurements.find(m => m.id === id);
    }

    /**
     * Delete measurement by ID
     * @param {number} id - Measurement ID
     * @returns {boolean} Success status
     */
    deleteMeasurement(id) {
        const index = this.measurements.findIndex(m => m.id === id);
        if (index !== -1) {
            this.measurements.splice(index, 1);
            return true;
        }
        return false;
    }

    /**
     * Clear all measurements
     */
    clearAllMeasurements() {
        this.measurements = [];
        this.currentMeasurement = null;
    }

    /**
     * Format measurement for display
     * @param {Object} measurement - Measurement record
     * @returns {Object} Formatted measurement
     */
    formatMeasurement(measurement) {
        return {
            id: measurement.id,
            timestamp: new Date(measurement.timestamp).toLocaleString(),
            width: this.formatDimension(measurement.widthMM),
            height: this.formatDimension(measurement.heightMM),
            area: this.formatArea(measurement.areaMM2),
            mode: measurement.mode
        };
    }

    /**
     * Format dimension value (auto-select appropriate unit)
     * @param {number} mm - Dimension in millimeters
     * @returns {string} Formatted dimension string
     */
    formatDimension(mm) {
        if (mm >= 10000) {
            // Convert to meters
            return `${(mm / 1000).toFixed(2)} m`;
        } else if (mm >= 1000) {
            // Show both meters and millimeters
            return `${(mm / 1000).toFixed(3)} m (${mm.toFixed(0)} mm)`;
        } else {
            // Show in millimeters
            return `${mm.toFixed(1)} mm`;
        }
    }

    /**
     * Format area value (auto-select appropriate unit)
     * @param {number} mm2 - Area in square millimeters
     * @returns {string} Formatted area string
     */
    formatArea(mm2) {
        if (mm2 >= 1000000) {
            // Convert to square meters
            return `${(mm2 / 1000000).toFixed(3)} m²`;
        } else if (mm2 >= 10000) {
            // Convert to square centimeters
            return `${(mm2 / 100).toFixed(1)} cm²`;
        } else {
            // Show in square millimeters
            return `${mm2.toFixed(0)} mm²`;
        }
    }

    /**
     * Export measurements to CSV format
     * @returns {string} CSV string
     */
    exportToCSV() {
        if (this.measurements.length === 0) {
            return '';
        }

        // CSV header
        let csv = 'ID,Timestamp,Width (mm),Height (mm),Area (mm²),Width (m),Height (m),Area (m²),Mode,Calibration (px/mm)\n';

        // Add each measurement
        this.measurements.forEach(m => {
            csv += `${m.id},`;
            csv += `"${new Date(m.timestamp).toLocaleString()}",`;
            csv += `${m.widthMM.toFixed(2)},`;
            csv += `${m.heightMM.toFixed(2)},`;
            csv += `${m.areaMM2.toFixed(2)},`;
            csv += `${(m.widthMM / 1000).toFixed(4)},`;
            csv += `${(m.heightMM / 1000).toFixed(4)},`;
            csv += `${(m.areaMM2 / 1000000).toFixed(6)},`;
            csv += `${m.mode},`;
            csv += `${m.calibrationPPM.toFixed(4)}\n`;
        });

        return csv;
    }

    /**
     * Export measurements to JSON format
     * @returns {string} JSON string
     */
    exportToJSON() {
        return JSON.stringify({
            exportDate: new Date().toISOString(),
            measurementCount: this.measurements.length,
            measurements: this.measurements
        }, null, 2);
    }

    /**
     * Download file to device
     * @param {string} content - File content
     * @param {string} filename - File name
     * @param {string} mimeType - MIME type
     */
    downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    /**
     * Export and download measurements as CSV
     */
    downloadCSV() {
        const csv = this.exportToCSV();
        if (csv) {
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            this.downloadFile(csv, `fabric_measurements_${timestamp}.csv`, 'text/csv');
        }
    }

    /**
     * Export and download measurements as JSON
     */
    downloadJSON() {
        const json = this.exportToJSON();
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        this.downloadFile(json, `fabric_measurements_${timestamp}.json`, 'application/json');
    }

    /**
     * Get statistics from all measurements
     * @returns {Object} Statistics
     */
    getStatistics() {
        if (this.measurements.length === 0) {
            return null;
        }

        const widths = this.measurements.map(m => m.widthMM);
        const heights = this.measurements.map(m => m.heightMM);
        const areas = this.measurements.map(m => m.areaMM2);

        return {
            count: this.measurements.length,
            width: {
                min: Math.min(...widths),
                max: Math.max(...widths),
                avg: widths.reduce((a, b) => a + b, 0) / widths.length
            },
            height: {
                min: Math.min(...heights),
                max: Math.max(...heights),
                avg: heights.reduce((a, b) => a + b, 0) / heights.length
            },
            area: {
                min: Math.min(...areas),
                max: Math.max(...areas),
                avg: areas.reduce((a, b) => a + b, 0) / areas.length
            }
        };
    }

    /**
     * Import measurements from JSON
     * @param {string} jsonData - JSON string
     * @returns {Object} Import result
     */
    importFromJSON(jsonData) {
        try {
            const data = JSON.parse(jsonData);

            if (data.measurements && Array.isArray(data.measurements)) {
                this.measurements = data.measurements;
                return {
                    success: true,
                    message: `Imported ${data.measurements.length} measurements`
                };
            }

            return {
                success: false,
                message: 'Invalid JSON format'
            };
        } catch (error) {
            return {
                success: false,
                message: `Import failed: ${error.message}`
            };
        }
    }
}
