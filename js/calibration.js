/**
 * Calibration System
 * Handles camera calibration using reference objects to convert pixels to millimeters
 */

class CalibrationSystem {
    constructor() {
        this.pixelsPerMM = null;
        this.isCalibrated = false;
        this.referenceObject = null;
        this.calibrationHistory = [];
    }

    /**
     * Perform calibration using reference object
     * @param {ImageData} imageData - Image containing reference object
     * @param {number} referenceWidthMM - Known width of reference object in mm
     * @returns {Object} Calibration result
     */
    calibrate(imageData, referenceWidthMM) {
        const imageProcessor = new ImageProcessor();

        // Find reference object in image
        const refObject = imageProcessor.findReferenceObject(imageData);

        if (!refObject) {
            return {
                success: false,
                message: 'Could not detect reference object. Ensure a bright, rectangular object (like A4 paper) is visible in the frame.'
            };
        }

        // Calculate pixels per millimeter
        const pixelWidth = refObject.width;
        this.pixelsPerMM = pixelWidth / referenceWidthMM;
        this.isCalibrated = true;
        this.referenceObject = refObject;

        // Store calibration in history
        const calibrationData = {
            timestamp: new Date().toISOString(),
            pixelsPerMM: this.pixelsPerMM,
            referenceWidthMM: referenceWidthMM,
            referenceWidthPixels: pixelWidth,
            referenceObject: refObject
        };
        this.calibrationHistory.push(calibrationData);

        return {
            success: true,
            message: `Calibration successful! ${this.pixelsPerMM.toFixed(4)} pixels per mm`,
            data: calibrationData
        };
    }

    /**
     * Manual calibration by specifying pixels per mm
     * @param {number} pixelsPerMM - Pixels per millimeter ratio
     */
    setManualCalibration(pixelsPerMM) {
        this.pixelsPerMM = pixelsPerMM;
        this.isCalibrated = true;

        const calibrationData = {
            timestamp: new Date().toISOString(),
            pixelsPerMM: this.pixelsPerMM,
            method: 'manual'
        };
        this.calibrationHistory.push(calibrationData);

        return {
            success: true,
            message: 'Manual calibration set successfully',
            data: calibrationData
        };
    }

    /**
     * Convert pixels to millimeters
     * @param {number} pixels - Number of pixels
     * @returns {number} Length in millimeters
     */
    pixelsToMM(pixels) {
        if (!this.isCalibrated) {
            throw new Error('System not calibrated. Please calibrate first.');
        }
        return pixels / this.pixelsPerMM;
    }

    /**
     * Convert millimeters to pixels
     * @param {number} mm - Length in millimeters
     * @returns {number} Number of pixels
     */
    mmToPixels(mm) {
        if (!this.isCalibrated) {
            throw new Error('System not calibrated. Please calibrate first.');
        }
        return mm * this.pixelsPerMM;
    }

    /**
     * Calculate area in square millimeters from pixel area
     * @param {number} pixelArea - Area in square pixels
     * @returns {number} Area in square millimeters
     */
    pixelAreaToMM2(pixelArea) {
        if (!this.isCalibrated) {
            throw new Error('System not calibrated. Please calibrate first.');
        }
        return pixelArea / (this.pixelsPerMM * this.pixelsPerMM);
    }

    /**
     * Get calibration status
     * @returns {Object} Status information
     */
    getStatus() {
        return {
            isCalibrated: this.isCalibrated,
            pixelsPerMM: this.pixelsPerMM,
            calibrationCount: this.calibrationHistory.length,
            lastCalibration: this.calibrationHistory.length > 0
                ? this.calibrationHistory[this.calibrationHistory.length - 1]
                : null
        };
    }

    /**
     * Reset calibration
     */
    reset() {
        this.pixelsPerMM = null;
        this.isCalibrated = false;
        this.referenceObject = null;
    }

    /**
     * Get calibration history
     * @returns {Array} Array of calibration records
     */
    getHistory() {
        return this.calibrationHistory;
    }

    /**
     * Export calibration data
     * @returns {string} JSON string of calibration data
     */
    exportCalibration() {
        return JSON.stringify({
            currentCalibration: {
                isCalibrated: this.isCalibrated,
                pixelsPerMM: this.pixelsPerMM
            },
            history: this.calibrationHistory
        }, null, 2);
    }

    /**
     * Import calibration data
     * @param {string} jsonData - JSON string of calibration data
     * @returns {Object} Import result
     */
    importCalibration(jsonData) {
        try {
            const data = JSON.parse(jsonData);

            if (data.currentCalibration && data.currentCalibration.pixelsPerMM) {
                this.pixelsPerMM = data.currentCalibration.pixelsPerMM;
                this.isCalibrated = data.currentCalibration.isCalibrated;
            }

            if (data.history && Array.isArray(data.history)) {
                this.calibrationHistory = data.history;
            }

            return {
                success: true,
                message: 'Calibration data imported successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: `Failed to import calibration: ${error.message}`
            };
        }
    }

    /**
     * Validate calibration accuracy
     * @param {ImageData} imageData - Image with known object
     * @param {number} expectedWidthMM - Expected width in mm
     * @returns {Object} Validation result with accuracy percentage
     */
    validateCalibration(imageData, expectedWidthMM) {
        if (!this.isCalibrated) {
            return {
                success: false,
                message: 'System not calibrated'
            };
        }

        const imageProcessor = new ImageProcessor();
        const refObject = imageProcessor.findReferenceObject(imageData);

        if (!refObject) {
            return {
                success: false,
                message: 'Could not detect reference object for validation'
            };
        }

        const measuredWidthMM = this.pixelsToMM(refObject.width);
        const error = Math.abs(measuredWidthMM - expectedWidthMM);
        const errorPercentage = (error / expectedWidthMM) * 100;
        const accuracy = 100 - errorPercentage;

        return {
            success: true,
            measuredWidthMM: measuredWidthMM,
            expectedWidthMM: expectedWidthMM,
            errorMM: error,
            errorPercentage: errorPercentage,
            accuracy: accuracy,
            message: `Validation complete. Accuracy: ${accuracy.toFixed(2)}%`
        };
    }

    /**
     * Get recommended calibration distance based on camera FOV
     * @param {number} objectSizeMM - Size of reference object in mm
     * @param {number} desiredPixels - Desired size in pixels (for optimal detection)
     * @returns {string} Recommendation message
     */
    getCalibrationRecommendation(objectSizeMM = 210, desiredPixels = 500) {
        if (!this.isCalibrated) {
            return 'Place reference object to fill approximately 1/3 of the camera frame for best results.';
        }

        const currentPixels = this.mmToPixels(objectSizeMM);

        if (currentPixels < desiredPixels * 0.8) {
            return 'Move camera closer to the reference object for better accuracy.';
        } else if (currentPixels > desiredPixels * 1.5) {
            return 'Move camera further from the reference object for better accuracy.';
        } else {
            return 'Distance is optimal for calibration.';
        }
    }
}
