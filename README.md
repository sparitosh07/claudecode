# Fabric Dimension Measurement System

A smartphone-based precision measurement system for fabric rolls, providing millimeter-accurate measurements using computer vision and calibration technology.

## Overview

This application enables fabric manufacturers and quality control personnel to measure fabric roll dimensions with millimeter precision using just a smartphone camera. The system uses advanced computer vision algorithms for edge detection and a calibration system to convert pixel measurements to real-world dimensions.

## Features

- **📱 Mobile-First Design**: Optimized for smartphone use on fabric checking machines
- **📏 Millimeter Precision**: Accurate measurements down to 1mm using calibration
- **📐 Automatic Calibration**: Simple calibration using common reference objects (A4 paper, rulers)
- **🎯 Auto-Detection**: Automatic fabric edge detection using computer vision
- **💾 Measurement History**: Save and track multiple measurements
- **📊 Data Export**: Export measurements to CSV or JSON format
- **🔄 Dual Camera Support**: Switch between front and rear cameras
- **💡 Real-Time Overlay**: Visual feedback with measurement overlays
- **📱 Offline Capable**: Works without internet connection

## Technology Stack

- **Frontend**: Pure HTML5, CSS3, JavaScript (no frameworks required)
- **Computer Vision**: Custom edge detection algorithms (Sobel, Gaussian blur)
- **Camera API**: WebRTC/getUserMedia for camera access
- **Storage**: LocalStorage for persistent data
- **Mobile**: Progressive Web App (PWA) ready

## Quick Start

### 1. Setup

Simply open the `index.html` file in a modern mobile browser:

```bash
# Option 1: Direct file access (may have camera restrictions)
# Open index.html directly in browser

# Option 2: Use a local web server (recommended)
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000

# Node.js (with http-server)
npx http-server -p 8000

# Then open: http://localhost:8000
```

### 2. Camera Access

For best results, use HTTPS or localhost. Browsers require secure contexts for camera access:
- **Local testing**: Use `localhost` or `127.0.0.1`
- **Production**: Deploy with HTTPS enabled

## Usage Instructions

### Step 1: Start Camera

1. Open the application on your smartphone
2. Tap the **"Start Camera"** button
3. Grant camera permissions when prompted
4. Ensure good lighting on the fabric

### Step 2: Calibrate System

Calibration is required for accurate measurements:

1. Place a reference object in view:
   - **A4 Paper**: 210mm width (recommended)
   - **Letter Paper**: 215.9mm width
   - **Ruler**: Any known dimension
2. Enter the reference width in millimeters
3. Tap **"Calibrate"** button
4. Wait for green rectangle to appear around reference object
5. Calibration data is saved automatically

**Tips for Best Calibration:**
- Use a flat, white reference object
- Ensure reference object is well-lit
- Keep reference object parallel to camera
- Fill about 1/3 of the frame with reference object

### Step 3: Measure Fabric

1. Position fabric roll in camera view:
   - Ensure entire width is visible
   - Keep fabric parallel to camera
   - Maintain consistent distance from calibration
2. Select measurement mode:
   - **Auto Detect**: Automatic edge detection (recommended)
   - **Manual Select**: Coming soon
3. Tap **"Measure Fabric"** button
4. Review results displayed on screen

### Step 4: Save and Export

- **Save**: Tap "Save" to add measurement to history
- **Export**: Export all measurements as CSV or JSON
- **Clear**: Clear current measurement overlay

## Measurement Accuracy

### Expected Accuracy

- **Calibration Distance**: ±0.5-2mm depending on camera quality
- **Measurement**: ±1-3mm for objects within calibrated distance range
- **Optimal Range**: 50cm - 200cm from camera

### Factors Affecting Accuracy

1. **Camera Quality**: Higher resolution = better accuracy
2. **Lighting**: Even, bright lighting is crucial
3. **Distance**: Maintain similar distance between calibration and measurement
4. **Fabric Edges**: Clear, distinct edges provide best results
5. **Camera Stability**: Use tripod or steady surface

### Best Practices

- ✅ Calibrate before each measurement session
- ✅ Use consistent lighting
- ✅ Keep camera perpendicular to fabric
- ✅ Ensure fabric is flat and straight
- ✅ Use A4 paper for calibration (universally available)
- ❌ Avoid shadows on fabric
- ❌ Don't change distance significantly between calibration and measurement
- ❌ Avoid wrinkled or curved fabric surfaces

## Technical Details

### Architecture

```
├── index.html              # Main application interface
├── css/
│   └── style.css          # Responsive styling
├── js/
│   ├── app.js             # Main application controller
│   ├── camera.js          # Camera handling and video stream
│   ├── calibration.js     # Calibration system
│   ├── measurement.js     # Measurement calculations
│   └── imageProcessing.js # Computer vision algorithms
└── assets/                # Images and resources
```

### Image Processing Pipeline

1. **Capture**: Frame capture from video stream
2. **Grayscale**: RGB to grayscale conversion
3. **Blur**: Gaussian blur for noise reduction
4. **Edge Detection**: Sobel operator for edge detection
5. **Threshold**: Binary threshold for edge extraction
6. **Contour Detection**: Find largest rectangular contour
7. **Calibration**: Convert pixels to millimeters
8. **Display**: Overlay measurements on video feed

### Calibration Algorithm

```javascript
pixelsPerMM = referencePixelWidth / referenceActualWidthMM
actualDimensionMM = measuredPixels / pixelsPerMM
```

### Browser Compatibility

| Browser | Version | Support |
|---------|---------|---------|
| Chrome (Android) | 53+ | ✅ Full |
| Safari (iOS) | 11+ | ✅ Full |
| Firefox (Android) | 68+ | ✅ Full |
| Samsung Internet | 6.2+ | ✅ Full |
| Edge (Android) | 79+ | ✅ Full |

**Requirements:**
- Camera access permission
- JavaScript enabled
- Modern browser with WebRTC support

## Data Export Formats

### CSV Format

```csv
ID,Timestamp,Width (mm),Height (mm),Area (mm²),Width (m),Height (m),Area (m²),Mode,Calibration (px/mm)
1701234567890,"2024-11-28 10:30:45",1200.50,2500.75,3001875.38,1.2005,2.5008,3.0019,auto,5.2341
```

### JSON Format

```json
{
  "exportDate": "2024-11-28T10:30:45.123Z",
  "measurementCount": 1,
  "measurements": [
    {
      "id": 1701234567890,
      "timestamp": "2024-11-28T10:30:45.123Z",
      "mode": "auto",
      "widthMM": 1200.5,
      "heightMM": 2500.75,
      "areaMM2": 3001875.38,
      "calibrationPPM": 5.2341
    }
  ]
}
```

## Troubleshooting

### Camera Won't Start

- **Check Permissions**: Ensure camera access is granted in browser settings
- **HTTPS Required**: Use HTTPS or localhost
- **Browser Support**: Update to latest browser version
- **Other Apps**: Close other apps using the camera

### Calibration Fails

- **Reference Not Detected**:
  - Ensure reference object is white/bright
  - Improve lighting
  - Make reference object larger in frame
- **Inaccurate Results**:
  - Verify reference dimensions
  - Keep object flat and parallel
  - Avoid shadows

### Measurement Inaccurate

- **Recalibrate**: Perform calibration again
- **Distance**: Maintain same distance as calibration
- **Lighting**: Ensure even lighting on fabric
- **Edge Quality**: Ensure clear fabric edges

### Performance Issues

- **Reduce Resolution**: Some phones may struggle with high resolution
- **Close Apps**: Close background applications
- **Cool Down**: High camera usage can cause thermal throttling

## Security & Privacy

- **No Data Upload**: All processing is done locally on device
- **No Internet Required**: Works completely offline
- **Local Storage Only**: Data saved only in browser's localStorage
- **Camera Access**: Only used when explicitly started by user

## Future Enhancements

- [ ] Manual measurement mode with touch selection
- [ ] Multiple fabric roll measurements in single frame
- [ ] QR code integration for fabric tracking
- [ ] Cloud sync for measurements
- [ ] Image capture and attachment to measurements
- [ ] Fabric pattern/defect detection
- [ ] Automatic measurement intervals
- [ ] PWA offline installation
- [ ] Multi-language support

## Contributing

Contributions are welcome! Areas for improvement:
- Enhanced edge detection algorithms
- Better calibration methods (ArUco markers, etc.)
- UI/UX improvements
- Additional export formats
- Testing on various devices

## License

This project is provided as-is for fabric measurement applications.

## Support

For issues, questions, or suggestions:
1. Check the Troubleshooting section
2. Review camera permissions and browser compatibility
3. Ensure proper lighting and setup

## Acknowledgments

- Computer vision algorithms based on standard image processing techniques
- Edge detection using Sobel operator
- Calibration methodology from photogrammetry principles

---

**Version**: 1.0.0
**Last Updated**: December 2024
**Platform**: Web (Mobile-First)