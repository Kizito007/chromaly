import { useState, useRef } from 'react';
import uploadIcon from "/images/upload.png";
import generate from "/images/generate.png";
import ColorThief from 'colorthief';
import "./Processor.css";

export const ImageProcessor = () => {
    const [selectedImage, setSelectedImage] = useState(null);
    const [hexCode, setHexCode] = useState('');
    const [activeTab, setActiveTab] = useState('upload');
    const [imageUploaded, setImageUploaded] = useState(false);
    const [dragActive, setDragActive] = useState(false);
    const inputRef = useRef(null);
    const [colorName, setColorName] = useState('');
    const [similarName, setSimilarName] = useState('');
    const [exactName, setExactName] = useState(false);
    const [shades, setShades] = useState([]);
    const imgRef = useRef(null);

    const handleImageUpload = (event) => {
        const file = event.target.files[0];
        if (file) {
            // Revoke the previous image URL if it exists
            if (selectedImage) {
                URL.revokeObjectURL(selectedImage);
            }
            const imageUrl = URL.createObjectURL(file);
            setSelectedImage(imageUrl);
            setImageUploaded(true);
            // Reset the file input to allow re-uploads of the same file
            if (inputRef.current) {
                inputRef.current.value = '';
            }
        }
    };

    // Drag and drop handlers
    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];
            const imageUrl = URL.createObjectURL(file);
            setSelectedImage(imageUrl);
            setImageUploaded(true);
        }
    };

    const extractColor = async () => {
        if (!imgRef.current) {
            console.warn("Image reference is null");
            return;
        }

        const img = imgRef.current;
        
        if (!img.complete) {
            console.warn("Image is not fully loaded");
            return;
        }

        try {
            const colorThief = new ColorThief();
            const dominantColor = colorThief.getColor(img);
            const hex = rgbToHex(dominantColor[0], dominantColor[1], dominantColor[2]);
            setHexCode(hex);
            await fetchColorData(hex);
        } catch (error) {
            console.error("Error extracting color:", error);
        }
    };

    const fetchColorData = async (hex) => {
        try {
            const response = await fetch(`https://www.thecolorapi.com/id?hex=${hex.replace('#', '')}`);
            if (!response.ok) {
                throw new Error("Failed to fetch color name");
            }
            const data = await response.json();
            
            if (data.name.exact_match_name) {
                setExactName(true);
                setColorName(data.name.value);
            } else {
                setExactName(false);
                setSimilarName(data.name.value);
            }
            
            // Fetch color shades
            const shadesResponse = await fetch(`https://www.thecolorapi.com/scheme?hex=${hex.replace('#', '')}&mode=monochrome&count=5`);
            if (shadesResponse.ok) {
                const shadesData = await shadesResponse.json();
                setShades(shadesData.colors.map(color => color.hex.value));
            }
        } catch (error) {
            console.error("Error fetching color data:", error);
        }
    };

    const handleHexSubmit = async () => {
        if (!hexCode.match(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/)) {
            alert("Please enter a valid hex color code");
            return;
        }
        await fetchColorData(hexCode);
    };

    // const handleImageLoad = () => {
    //     extractColor();
    // };

    const rgbToHex = (r, g, b) => {
        return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()}`;
    };

    return (   
        <div className="image-processor">
            <div className="tabs">
                <button 
                    className={`tab ${activeTab === 'upload' ? 'active' : ''}`} 
                    onClick={() => setActiveTab('upload')}
                >
                    Upload Image
                </button>
                <button 
                    className={`tab ${activeTab === 'hex' ? 'active' : ''}`} 
                    onClick={() => setActiveTab('hex')}
                >
                    Hex Code
                </button>
            </div>

            {activeTab === 'upload' && (
                <>
                    <div className='upload-container'>
                        <div 
                            className={`upload-tab${dragActive ? ' drag-active' : ''}`}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                        >
                            {!imageUploaded ? (
                                <label>
                                    <input 
                                        type="file"
                                        accept="image/*" 
                                        onChange={handleImageUpload} 
                                        ref={inputRef}
                                        style={{ display: 'none' }}
                                    />
                                    <div 
                                        className="drop-area"
                                        // onClick={() => inputRef.current?.click()}
                                        style={{ cursor: 'pointer', display: 'contents' }}
                                    >
                                        <img src={uploadIcon} alt="Upload" className="upload-icon" />
                                        <span className="select-image-btn">Select Image</span>
                                        <span className="upload-hint">Drag and drop an image, or click to browse</span>
                                    </div>
                                </label>
                            ) : (
                                <img 
                                    src={selectedImage} 
                                    alt="Uploaded" 
                                    className="uploaded-image" 
                                    crossOrigin="anonymous"
                                    ref={imgRef}
                                    // onLoad={handleImageLoad}
                                />
                            )}
                        </div>
                        <div className="color-info results-panel">
                            <div className="results-header">
                                <span>Results</span>
                                <span className="match-percent">0% match</span>
                            </div>
                            <div className="color-preview-row">
                                <div className="color-preview" style={{background: hexCode }} />
                                <div className="color-details">
                                    <div className="color-name-row">
                                        <span className="color-label">Name</span>
                                        <span className="color-name">{colorName || "Unidentified"}</span>
                                    </div>
                                    <div className="color-hex-row">
                                        <span className="color-label">Hex</span>
                                        <span className="color-hex">{hexCode || "#"}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="similar-names">
                                <div className="similar-label">Similar Color Name</div>
                                {!exactName && similarName && (
                                    <div className="similar-list">
                                        <div className="similar-name">{similarName}</div>
                                    </div>
                                )}
                            </div>
                            {shades.length > 0 && (
                                <div className="color-shades">
                                    <div className="shades-label">Color Shades</div>
                                    <div className="shades-list">
                                        {shades.map((shade, index) => (
                                            <div 
                                                key={index} 
                                                className="shade-preview" 
                                                style={{backgroundColor: shade}}
                                                title={shade}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                    <div className='generator-buttons'>
                        <button 
                            className="generate-button" 
                            onClick={extractColor}
                        >
                            <span><img src={generate} alt="generate" /> Generate</span>
                        </button>
                        {imageUploaded && (
                            <label className='replace-button'>
                                <input 
                                    type="file"
                                    accept="image/*" 
                                    onChange={handleImageUpload} 
                                    style={{ display: 'none' }}
                                />
                                Replace
                            </label>
                        )}
                    </div>
                    <span className='color-generator-info'>
                        We crafted our color generator like an art student that's studied thousands of 
                        beautiful images and can now suggest perfect palettes for you.
                    </span>
                </>
            )}

            {activeTab === 'hex' && (
                <>
                    <div className="hex-tab">
                        <input 
                            type="text" 
                            placeholder="Enter hex code (e.g., #FFFFFF)" 
                            value={hexCode} 
                            onChange={(e) => setHexCode(e.target.value)} 
                            pattern="^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$"
                            maxLength="7"
                        />
                        <button 
                            className="generate-button"
                            onClick={handleHexSubmit}
                        >
                            <span><img src={generate} alt="generate" /> Generate Name </span>
                        </button>
                    </div>
                    <div className="color-info results-panel">
                        <div className="color-preview-row">
                            <div className="color-preview" style={{background: hexCode ?? '#121212'}} />
                            <div className="color-details">
                                <div className="color-name-row">
                                    <span className="color-label">Name</span>
                                    <span className="color-name">{colorName}</span>
                                </div>
                                <div className="color-hex-row">
                                    <span className="color-label">Hex</span>
                                    <span className="color-hex">{hexCode}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <span className='color-generator-info'>
                        Enter a hex color code (e.g., #333333) to find its name and color shades.
                    </span>
                </>
            )}
        </div>
    );
};