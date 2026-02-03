import { useState, useRef } from 'react';
import uploadIcon from "/images/upload.png";
import generate from "/images/generate.png";
import ColorThief from 'colorthief';
import "./Processor.css";

export const ExtractorProcessor = () => {
    const [selectedImage, setSelectedImage] = useState(null);
    const [hexCode, setHexCode] = useState('');
    const [activeTab, setActiveTab] = useState('upload');
    const [imageUploaded, setImageUploaded] = useState(false);
    const [dragActive, setDragActive] = useState(false);
    const inputRef = useRef(null);
    const [palette, setPalette] = useState([]);
    const [colorNames, setColorNames] = useState([]);
    const [colorName, setColorName] = useState('');
    const [copiedIndex, setCopiedIndex] = useState(null);
    const imgRef = useRef(null);

    const handleImageUpload = (event) => {
        const file = event.target.files[0];
        if (file) {
            if (selectedImage) {
                URL.revokeObjectURL(selectedImage);
            }
            const imageUrl = URL.createObjectURL(file);
            setSelectedImage(imageUrl);
            setImageUploaded(true);
            if (inputRef.current) {
                inputRef.current.value = '';
            }
        }
    };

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

    const fetchColorName = async (hex) => {
        try {
            const response = await fetch(`https://www.thecolorapi.com/id?hex=${hex.replace('#', '')}`);
            if (!response.ok) {
                throw new Error("Failed to fetch color name");
            }
            const data = await response.json();
            return data.name.value;
        } catch (error) {
            console.error("Error fetching color name:", error);
            return "Unknown Color";
        }
    };

    const extractPalette = async () => {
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
            const paletteColors = colorThief.getPalette(img, 6);
            const hexPalette = paletteColors.map(color => 
                `#${((1 << 24) + (color[0] << 16) + (color[1] << 8) + color[2]).toString(16).slice(1).toUpperCase()}`
            );
            
            // Fetch names for all colors in parallel
            const names = await Promise.all(hexPalette.map(hex => fetchColorName(hex)));
            
            setPalette(hexPalette);
            setColorNames(names);
        } catch (error) {
            console.error("Error extracting palette:", error);
        }
    };

    const handleImageLoad = () => {
        extractPalette();
    };

    const copyHexToClipboard = (hex, index) => {
        navigator.clipboard.writeText(hex);
        setCopiedIndex(index);
        setTimeout(() => setCopiedIndex(null), 2000);
    };

    const downloadPalette = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 500;
        canvas.height = 300;
        
        palette.forEach((color, index) => {
            ctx.fillStyle = color;
            ctx.fillRect(index * 100, 0, 100, canvas.height);
            
            ctx.fillStyle = '#ffffff';
            ctx.font = '16px Arial';
            ctx.fillText(colorNames[index], index * 100 + 10, 20);
            ctx.fillText(color, index * 100 + 10, 40);
        });

        const link = document.createElement('a');
        link.download = 'color-palette.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
    };
    
    const fetchColorData = async (hex) => {
        try {
            const response = await fetch(`https://www.thecolorapi.com/id?hex=${hex.replace('#', '')}`);
            if (!response.ok) {
                throw new Error("Failed to fetch color name");
            }
            const data = await response.json();
            
            if (data.name.exact_match_name) {
                setColorName(data.name.value);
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
                                        onClick={() => inputRef.current?.click()}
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
                                    onLoad={handleImageLoad}
                                />
                            )}
                        </div>
                        {palette.length > 0 && (
                            <div className="color-info results-panel">
                                <div className="results-header">
                                    <span>Extracted Palette</span>
                                </div>
                                <div className="palette-grid">
                                    {palette.map((color, index) => (
                                        <div key={index}>
                                            <div 
                                                className="palette-color" 
                                                style={{ backgroundColor: color }}
                                            />
                                            <div className="palette-name">Name</div>
                                            <div className="palette-hex-row">
                                                <span className="palette-hex">{colorNames[index] || "Loading..."}</span>
                                                <button 
                                                    className="copy-hex-button"
                                                    onClick={() => copyHexToClipboard(color, index)}
                                                    title="Copy to clipboard"
                                                >
                                                    {copiedIndex === index ? 'Copied!' : 'Copy'}
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <button 
                                    className='download-button'
                                    onClick={downloadPalette}
                                >
                                    Download
                                </button>
                            </div>
                        )}
                    </div>
                    <div className='generator-buttons'>
                        <button 
                            className="generate-button" 
                            onClick={extractPalette}
                            disabled={!selectedImage}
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