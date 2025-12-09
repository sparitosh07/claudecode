/**
 * Image Processing Module
 * Handles edge detection, contour finding, and fabric detection
 */

class ImageProcessor {
    constructor() {
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');
    }

    /**
     * Convert image to grayscale
     * @param {ImageData} imageData - Input image data
     * @returns {ImageData} Grayscale image data
     */
    toGrayscale(imageData) {
        const data = imageData.data;
        for (let i = 0; i < data.length; i += 4) {
            const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
            data[i] = gray;
            data[i + 1] = gray;
            data[i + 2] = gray;
        }
        return imageData;
    }

    /**
     * Apply Gaussian blur for noise reduction
     * @param {ImageData} imageData - Input image data
     * @returns {ImageData} Blurred image data
     */
    gaussianBlur(imageData) {
        const width = imageData.width;
        const height = imageData.height;
        const data = imageData.data;
        const output = new Uint8ClampedArray(data);

        // 3x3 Gaussian kernel
        const kernel = [
            [1, 2, 1],
            [2, 4, 2],
            [1, 2, 1]
        ];
        const kernelSum = 16;

        for (let y = 1; y < height - 1; y++) {
            for (let x = 1; x < width - 1; x++) {
                let r = 0, g = 0, b = 0;

                for (let ky = -1; ky <= 1; ky++) {
                    for (let kx = -1; kx <= 1; kx++) {
                        const idx = ((y + ky) * width + (x + kx)) * 4;
                        const weight = kernel[ky + 1][kx + 1];
                        r += data[idx] * weight;
                        g += data[idx + 1] * weight;
                        b += data[idx + 2] * weight;
                    }
                }

                const outIdx = (y * width + x) * 4;
                output[outIdx] = r / kernelSum;
                output[outIdx + 1] = g / kernelSum;
                output[outIdx + 2] = b / kernelSum;
            }
        }

        return new ImageData(output, width, height);
    }

    /**
     * Apply Sobel edge detection
     * @param {ImageData} imageData - Grayscale image data
     * @returns {ImageData} Edge detected image data
     */
    sobelEdgeDetection(imageData) {
        const width = imageData.width;
        const height = imageData.height;
        const data = imageData.data;
        const output = new Uint8ClampedArray(data.length);

        // Sobel kernels
        const sobelX = [
            [-1, 0, 1],
            [-2, 0, 2],
            [-1, 0, 1]
        ];

        const sobelY = [
            [-1, -2, -1],
            [0, 0, 0],
            [1, 2, 1]
        ];

        for (let y = 1; y < height - 1; y++) {
            for (let x = 1; x < width - 1; x++) {
                let gx = 0, gy = 0;

                for (let ky = -1; ky <= 1; ky++) {
                    for (let kx = -1; kx <= 1; kx++) {
                        const idx = ((y + ky) * width + (x + kx)) * 4;
                        const pixel = data[idx];
                        gx += pixel * sobelX[ky + 1][kx + 1];
                        gy += pixel * sobelY[ky + 1][kx + 1];
                    }
                }

                const magnitude = Math.sqrt(gx * gx + gy * gy);
                const outIdx = (y * width + x) * 4;
                output[outIdx] = magnitude;
                output[outIdx + 1] = magnitude;
                output[outIdx + 2] = magnitude;
                output[outIdx + 3] = 255;
            }
        }

        return new ImageData(output, width, height);
    }

    /**
     * Apply threshold to create binary image
     * @param {ImageData} imageData - Input image data
     * @param {number} threshold - Threshold value (0-255)
     * @returns {ImageData} Binary image data
     */
    threshold(imageData, threshold = 50) {
        const data = imageData.data;
        for (let i = 0; i < data.length; i += 4) {
            const value = data[i] > threshold ? 255 : 0;
            data[i] = value;
            data[i + 1] = value;
            data[i + 2] = value;
        }
        return imageData;
    }

    /**
     * Find the largest rectangular contour (fabric)
     * @param {ImageData} imageData - Binary edge image
     * @returns {Object} Rectangle {x, y, width, height}
     */
    findLargestRectangle(imageData) {
        const width = imageData.width;
        const height = imageData.height;
        const data = imageData.data;

        // Find bounding box of all edge pixels
        let minX = width, maxX = 0;
        let minY = height, maxY = 0;
        let edgeCount = 0;

        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const idx = (y * width + x) * 4;
                if (data[idx] > 128) { // Edge pixel
                    edgeCount++;
                    minX = Math.min(minX, x);
                    maxX = Math.max(maxX, x);
                    minY = Math.min(minY, y);
                    maxY = Math.max(maxY, y);
                }
            }
        }

        // Return null if not enough edges found
        if (edgeCount < 100) {
            return null;
        }

        // Add some padding
        const padding = 10;
        minX = Math.max(0, minX - padding);
        minY = Math.max(0, minY - padding);
        maxX = Math.min(width - 1, maxX + padding);
        maxY = Math.min(height - 1, maxY + padding);

        return {
            x: minX,
            y: minY,
            width: maxX - minX,
            height: maxY - minY
        };
    }

    /**
     * Detect fabric edges in image
     * @param {ImageData} imageData - Input image data
     * @returns {Object} Detection result with rectangle and edges
     */
    detectFabricEdges(imageData) {
        // Clone image data to avoid modifying original
        const clonedData = new ImageData(
            new Uint8ClampedArray(imageData.data),
            imageData.width,
            imageData.height
        );

        // Process image
        let processed = this.toGrayscale(clonedData);
        processed = this.gaussianBlur(processed);
        processed = this.sobelEdgeDetection(processed);
        processed = this.threshold(processed, 30);

        // Find fabric rectangle
        const rectangle = this.findLargestRectangle(processed);

        return {
            rectangle: rectangle,
            processedImage: processed
        };
    }

    /**
     * Find reference object (like A4 paper) for calibration
     * Uses color detection to find white/bright rectangular object
     * @param {ImageData} imageData - Input image data
     * @returns {Object} Rectangle of reference object
     */
    findReferenceObject(imageData) {
        const width = imageData.width;
        const height = imageData.height;
        const data = imageData.data;

        // Create brightness map
        const brightnessMap = new Uint8ClampedArray(width * height);
        for (let i = 0; i < data.length; i += 4) {
            const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
            brightnessMap[i / 4] = brightness;
        }

        // Find bright regions (likely paper)
        let minX = width, maxX = 0;
        let minY = height, maxY = 0;
        let brightPixels = 0;

        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const idx = y * width + x;
                if (brightnessMap[idx] > 200) { // Bright threshold
                    brightPixels++;
                    minX = Math.min(minX, x);
                    maxX = Math.max(maxX, x);
                    minY = Math.min(minY, y);
                    maxY = Math.max(maxY, y);
                }
            }
        }

        // Check if valid reference found
        if (brightPixels < 1000) {
            return null;
        }

        return {
            x: minX,
            y: minY,
            width: maxX - minX,
            height: maxY - minY
        };
    }

    /**
     * Calculate distance between two points
     * @param {Object} p1 - Point {x, y}
     * @param {Object} p2 - Point {x, y}
     * @returns {number} Distance in pixels
     */
    distance(p1, p2) {
        return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
    }

    /**
     * Get center point of rectangle
     * @param {Object} rect - Rectangle {x, y, width, height}
     * @returns {Object} Center point {x, y}
     */
    getCenterPoint(rect) {
        return {
            x: rect.x + rect.width / 2,
            y: rect.y + rect.height / 2
        };
    }
}
