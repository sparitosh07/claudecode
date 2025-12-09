/**
 * Camera Controller
 * Handles camera access, switching, and video stream management
 */

class CameraController {
    constructor() {
        this.stream = null;
        this.currentCamera = 'environment'; // 'environment' for back camera, 'user' for front
        this.videoElement = document.getElementById('cameraFeed');
        this.overlayCanvas = document.getElementById('overlayCanvas');
        this.processingCanvas = document.getElementById('processingCanvas');
        this.isActive = false;

        // Set up canvas contexts
        this.overlayCtx = this.overlayCanvas.getContext('2d');
        this.processingCtx = this.processingCanvas.getContext('2d');
    }

    /**
     * Start camera with specified facing mode
     */
    async startCamera(facingMode = this.currentCamera) {
        try {
            // Stop existing stream if any
            if (this.stream) {
                this.stopCamera();
            }

            // Request camera access
            const constraints = {
                video: {
                    facingMode: facingMode,
                    width: { ideal: 1920 },
                    height: { ideal: 1080 }
                },
                audio: false
            };

            this.stream = await navigator.mediaDevices.getUserMedia(constraints);
            this.videoElement.srcObject = this.stream;
            this.currentCamera = facingMode;
            this.isActive = true;

            // Wait for video metadata to load
            return new Promise((resolve) => {
                this.videoElement.onloadedmetadata = () => {
                    this.updateCanvasSizes();
                    resolve(true);
                };
            });

        } catch (error) {
            console.error('Error accessing camera:', error);
            alert('Could not access camera. Please ensure camera permissions are granted.');
            return false;
        }
    }

    /**
     * Stop camera and release stream
     */
    stopCamera() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
            this.videoElement.srcObject = null;
            this.isActive = false;
        }
    }

    /**
     * Switch between front and back camera
     */
    async switchCamera() {
        const newFacingMode = this.currentCamera === 'environment' ? 'user' : 'environment';
        return await this.startCamera(newFacingMode);
    }

    /**
     * Update canvas sizes to match video dimensions
     */
    updateCanvasSizes() {
        const videoWidth = this.videoElement.videoWidth;
        const videoHeight = this.videoElement.videoHeight;

        this.overlayCanvas.width = videoWidth;
        this.overlayCanvas.height = videoHeight;
        this.processingCanvas.width = videoWidth;
        this.processingCanvas.height = videoHeight;
    }

    /**
     * Capture current frame from video
     * @returns {ImageData} Image data from current frame
     */
    captureFrame() {
        if (!this.isActive) {
            console.error('Camera is not active');
            return null;
        }

        const width = this.videoElement.videoWidth;
        const height = this.videoElement.videoHeight;

        // Draw current video frame to processing canvas
        this.processingCtx.drawImage(this.videoElement, 0, 0, width, height);

        // Get image data
        return this.processingCtx.getImageData(0, 0, width, height);
    }

    /**
     * Draw rectangle on overlay canvas
     * @param {Object} rect - Rectangle coordinates {x, y, width, height}
     * @param {string} color - Stroke color
     * @param {number} lineWidth - Line width
     */
    drawRectangle(rect, color = '#00ff00', lineWidth = 3) {
        this.overlayCtx.strokeStyle = color;
        this.overlayCtx.lineWidth = lineWidth;
        this.overlayCtx.strokeRect(rect.x, rect.y, rect.width, rect.height);
    }

    /**
     * Draw line on overlay canvas
     * @param {Object} start - Start point {x, y}
     * @param {Object} end - End point {x, y}
     * @param {string} color - Stroke color
     * @param {number} lineWidth - Line width
     */
    drawLine(start, end, color = '#00ff00', lineWidth = 3) {
        this.overlayCtx.strokeStyle = color;
        this.overlayCtx.lineWidth = lineWidth;
        this.overlayCtx.beginPath();
        this.overlayCtx.moveTo(start.x, start.y);
        this.overlayCtx.lineTo(end.x, end.y);
        this.overlayCtx.stroke();
    }

    /**
     * Draw text on overlay canvas
     * @param {string} text - Text to draw
     * @param {Object} position - Position {x, y}
     * @param {string} color - Text color
     * @param {string} font - Font specification
     */
    drawText(text, position, color = '#00ff00', font = '20px Arial') {
        this.overlayCtx.font = font;
        this.overlayCtx.fillStyle = color;
        this.overlayCtx.fillText(text, position.x, position.y);
    }

    /**
     * Clear overlay canvas
     */
    clearOverlay() {
        const width = this.overlayCanvas.width;
        const height = this.overlayCanvas.height;
        this.overlayCtx.clearRect(0, 0, width, height);
    }

    /**
     * Draw crosshair at center of canvas
     */
    drawCrosshair() {
        const width = this.overlayCanvas.width;
        const height = this.overlayCanvas.height;
        const centerX = width / 2;
        const centerY = height / 2;
        const size = 30;

        this.overlayCtx.strokeStyle = '#00ff00';
        this.overlayCtx.lineWidth = 2;

        // Horizontal line
        this.overlayCtx.beginPath();
        this.overlayCtx.moveTo(centerX - size, centerY);
        this.overlayCtx.lineTo(centerX + size, centerY);
        this.overlayCtx.stroke();

        // Vertical line
        this.overlayCtx.beginPath();
        this.overlayCtx.moveTo(centerX, centerY - size);
        this.overlayCtx.lineTo(centerX, centerY + size);
        this.overlayCtx.stroke();
    }

    /**
     * Get video dimensions
     * @returns {Object} {width, height}
     */
    getVideoDimensions() {
        return {
            width: this.videoElement.videoWidth,
            height: this.videoElement.videoHeight
        };
    }

    /**
     * Check if camera is supported
     */
    static isCameraSupported() {
        return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    }
}
