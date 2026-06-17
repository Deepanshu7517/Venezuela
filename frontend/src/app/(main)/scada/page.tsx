"use client";

import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { format } from "date-fns";
import { Activity, ArrowLeft, Plus, Upload, Save, MousePointerClick, X, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { API_BASE_URL, API_ENDPOINTS } from "@/lib/api";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";

// --- Sub-components for overlays ---

const InvisibleButton = ({ onClick, top, left, width = "25%", height = "6%", label }: any) => (
  <button 
    onClick={onClick} 
    title={`Go to ${label}`}
    style={{ position: "absolute", top, left, width, height, transform: "translate(-50%, -50%)" }}
    className="bg-transparent hover:bg-white/20 cursor-pointer border-2 border-transparent hover:border-white transition-all rounded shadow-sm z-10"
  >
    <span className="sr-only">{label}</span>
  </button>
);

const DataValue = ({ 
  value, top, left, color = "yellow", size = 1, onMouseDown, isDraggable 
}: { 
  value: any, top: string, left: string, color?: "yellow" | "cyan", size?: number, onMouseDown?: (e: React.MouseEvent) => void, isDraggable?: boolean 
}) => {
  const textColor = color === "yellow" ? "text-yellow-400" : "text-cyan-400";
  const borderColor = color === "yellow" ? "border-yellow-500/50" : "border-cyan-500/50";
  
  return (
    <div 
      onMouseDown={onMouseDown}
      style={{ position: "absolute", top, left, transform: `translate(-50%, -50%) scale(${size})` }} 
      className={`z-10 bg-slate-950/95 backdrop-blur-md px-2.5 py-1.5 border ${borderColor} rounded shadow-[0_4px_20px_rgba(0,0,0,0.8)] font-mono font-bold text-[clamp(10px,1.2vw,16px)] leading-none ${textColor} tracking-wider whitespace-nowrap flex items-center justify-center ${isDraggable ? 'cursor-grab active:cursor-grabbing hover:ring-2 hover:ring-purple-500 transition-shadow' : ''}`}
    >
      {value !== undefined && value !== null ? Number(value).toFixed(2) : "-------"}
    </div>
  );
};

export default function ScadaInterface() {
  const latestData = useSelector((state: RootState) => state.telemetry.latestData);
  const rawLastUpdated = useSelector((state: RootState) => state.telemetry.lastUpdated);
  const lastUpdated = rawLastUpdated ? format(new Date(rawLastUpdated), "PPpp") : "";
  const [currentView, setCurrentView] = useState<string>("menu");

  // New State for Custom Pages
  const [customPages, setCustomPages] = useState<any[]>([]);
  const [isAddingPage, setIsAddingPage] = useState(false);
  const [wizardStep, setWizardStep] = useState<1 | 2>(1);
  const [newPageName, setNewPageName] = useState("");
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [availableKeys, setAvailableKeys] = useState<string[]>([]);
  const [selectedKey, setSelectedKey] = useState<string>("");
  const [newMappings, setNewMappings] = useState<any[]>([]);
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    fetchCustomPages();
  }, []);

  const fetchCustomPages = async () => {
    try {
      const res = await axios.get(API_ENDPOINTS.scada);
      setCustomPages(res.data || []);
    } catch {
      // Silently fail — this is a polling function that retries automatically
    }
  };

  const extractKeys = (data: any) => {
    if (!data) return [];
    const ignoreKeys = ["_id", "__v", "date", "time", "createdAt", "updatedAt"];
    return Object.keys(data).filter(k => !ignoreKeys.includes(k));
  };

  const openWizard = () => {
    setIsAddingPage(true);
    setWizardStep(1);
    setNewPageName("");
    setUploadedImage(null);
    setUploadedFile(null);
    setNewMappings([]);
    setSaveError(null);
    if (latestData) {
      const keys = extractKeys(latestData);
      setAvailableKeys(keys);
      if (keys.length > 0) setSelectedKey(keys[0]);
    } else {
      // Fallback keys if data isn't loaded yet
      setAvailableKeys(["TI_1101", "PI_1101", "FI_1201", "LT_01", "POA_01"]);
      setSelectedKey("TI_1101");
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Revoke previous object URL to avoid memory leaks
      if (uploadedImage && uploadedImage.startsWith("blob:")) {
        URL.revokeObjectURL(uploadedImage);
      }
      // Create a local preview URL (instant, no base64 encoding overhead)
      const previewUrl = URL.createObjectURL(file);
      setUploadedImage(previewUrl);
      setUploadedFile(file);
    }
  };

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (wizardStep !== 2 || !selectedKey || draggingIndex !== null) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const leftPercent = ((x / rect.width) * 100).toFixed(2) + "%";
    const topPercent = ((y / rect.height) * 100).toFixed(2) + "%";
    
    setNewMappings(prev => [
      ...prev,
      { key: selectedKey, top: topPercent, left: leftPercent, color: "yellow", size: 1 }
    ]);
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (draggingIndex === null) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const y = Math.max(0, Math.min(e.clientY - rect.top, rect.height));
    
    const leftPercent = ((x / rect.width) * 100).toFixed(2) + "%";
    const topPercent = ((y / rect.height) * 100).toFixed(2) + "%";

    setNewMappings(prev => {
      const next = [...prev];
      next[draggingIndex] = { ...next[draggingIndex], left: leftPercent, top: topPercent };
      return next;
    });
  };

  const handleCanvasMouseUp = () => {
    if (draggingIndex !== null) setDraggingIndex(null);
  };

  const removeMapping = (index: number) => {
    setNewMappings(prev => prev.filter((_, i) => i !== index));
  };

  const saveCustomPage = async () => {
    if (!newPageName || !uploadedFile) return;
    setSaveError(null);
    try {
      const formData = new FormData();
      formData.append("name", newPageName);
      formData.append("image", uploadedFile);
      formData.append("mappings", JSON.stringify(newMappings.map(m => ({
        key: m.key,
        top: m.top,
        left: m.left,
        color: m.color || "yellow",
        size: m.size || 1
      }))));

      // Do NOT set Content-Type manually — axios auto-detects FormData
      // and sets the correct multipart/form-data header with boundary
      await axios.post(API_ENDPOINTS.scada, formData);

      // Clean up the local preview URL
      if (uploadedImage && uploadedImage.startsWith("blob:")) {
        URL.revokeObjectURL(uploadedImage);
      }
      setIsAddingPage(false);
      fetchCustomPages();
    } catch (error: any) {
      const msg = error?.response?.data?.message || "Failed to save page. Check your connection and try again.";
      setSaveError(msg);
    }
  };

  const deleteCustomPage = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Delete this SCADA page?")) return;
    try {
      await axios.delete(`${API_ENDPOINTS.scada}/${id}`);
      fetchCustomPages();
      if (currentView === id) setCurrentView("menu");
    } catch {
      // Delete failed — silently ignore
    }
  };

  const TopBar = () => (
    <div className="flex items-center justify-between mb-4 bg-card p-4 rounded-lg shadow border border-white/5 backdrop-blur-sm">
      <div className="flex items-center space-x-4">
        <Activity className="h-6 w-6 text-primary" />
        <h2 className="text-xl font-bold tracking-tight">HMI / SCADA Portal</h2>
        {currentView !== "menu" && (
          <Button variant="outline" size="sm" onClick={() => setCurrentView("menu")} className="ml-4">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Menu
          </Button>
        )}
      </div>
      <div className="flex items-center space-x-6">
        <div className="text-sm">
          <span className="text-muted-foreground mr-2">Last Updated:</span>
          <span className={`font-mono font-bold ${lastUpdated ? "text-green-500" : "text-yellow-500"}`}>
            {lastUpdated || "Waiting for data..."}
          </span>
        </div>
        <Button onClick={openWizard} className="bg-indigo-600 hover:bg-indigo-700 text-white transition-all shadow-md">
          <Plus className="mr-2 h-4 w-4" /> Add Page
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6 max-w-[1600px] mx-auto w-full relative">
      <TopBar />

      <div className="relative w-full aspect-video bg-gray-950 border-4 border-gray-800 rounded-lg shadow-2xl overflow-hidden group">
        
        {/* Dynamic Background Image */}
        {customPages.find(p => p._id === currentView) ? (
          <img 
            key="custom-background"
            src={`${API_BASE_URL}${customPages.find(p => p._id === currentView)?.image}`} 
            alt={`SCADA View: ${currentView}`} 
            className="absolute inset-0 w-full h-full object-fill pointer-events-none"
          />
        ) : (
          <img 
            key="fallback-background"
            src={`/scada/${currentView}.png`} 
            alt={`SCADA View: ${currentView}`} 
            className="absolute inset-0 w-full h-full object-fill pointer-events-none" 
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.parentElement?.classList.add('bg-slate-900', 'flex', 'items-center', 'justify-center');
            }}
          />
        )}

        {/* --- MENU OVERLAYS --- */}
        {currentView === "menu" && (
          <>
            {/* Left Column Buttons (Hardcoded) */}
            <InvisibleButton label="Compressor" top="24%" left="21%" width="32%" height="8%" onClick={() => setCurrentView("compressor")} />
            <InvisibleButton label="Purification Unit" top="39%" left="21%" width="32%" height="8%" onClick={() => setCurrentView("purification")} />
            <InvisibleButton label="Turbine" top="53.5%" left="21%" width="32%" height="8%" onClick={() => setCurrentView("turbine")} />
            <InvisibleButton label="Rectification Unit" top="66.5%" left="21%" width="32%" height="8%" onClick={() => setCurrentView("rectification")} />
            
            {/* Custom Pages Overlay (Right Side) */}
            <div className="absolute top-[20%] right-[10%] w-[30%] h-[60%] flex flex-col gap-3 overflow-y-auto pr-2 z-20">
              {customPages.length > 0 && (
                <div className="text-white font-bold bg-black/50 p-2 rounded text-center border border-indigo-500/30 mb-2 shadow-lg backdrop-blur-md">Custom Pages</div>
              )}
              {customPages.map(page => (
                <div key={page._id} className="relative group">
                  <Button 
                    onClick={() => setCurrentView(page._id)} 
                    className="w-full h-12 bg-black/60 hover:bg-black/80 border border-indigo-500/30 hover:border-indigo-400 text-white font-bold shadow-lg shadow-indigo-500/10 backdrop-blur-md transition-all justify-start px-4"
                  >
                    <Activity className="w-4 h-4 mr-3 text-indigo-400" />
                    {page.name}
                  </Button>
                  <button onClick={(e) => deleteCustomPage(page._id, e)} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 transition-opacity bg-red-500/10 hover:bg-red-500/20 rounded-md" title="Delete custom page">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {/* --- CUSTOM PAGE OVERLAYS --- */}
        {customPages.find(p => p._id === currentView) && (
          <>
            {customPages.find(p => p._id === currentView)?.mappings.map((m: any, i: number) => (
              <DataValue key={`map-${currentView}-${i}`} value={latestData?.[m.key] || "123.45"} top={m.top} left={m.left} color={m.color} size={m.size || 1} />
            ))}
          </>
        )}

        {/* --- COMPRESSOR OVERLAYS --- */}
        {currentView === "compressor" && (
          <>
            <DataValue value={latestData?.PI_1101} top="29%" left="46.5%" />
            <DataValue value={latestData?.TI_1101} top="56.5%" left="52.5%" color="cyan" />
          </>
        )}

        {/* --- PURIFICATION OVERLAYS --- */}
        {currentView === "purification" && (
          <>
            <DataValue value={latestData?.TI_1201} top="29%" left="69%" color="cyan" />
            <DataValue value={latestData?.TI_1202} top="71%" left="32%" color="cyan" />
            <DataValue value={latestData?.FI_1201} top="71%" left="80%" />
          </>
        )}

        {/* --- TURBINE OVERLAYS --- */}
        {currentView === "turbine" && (
          <>
            <DataValue value={latestData?.PI_2002A} top="18%" left="47.5%" />
            <DataValue value={latestData?.PI_2001A} top="31%" left="45.5%" />
            <DataValue value={latestData?.S_401A} top="16%" left="62.5%" />
            <DataValue value={latestData?.TI_401A} top="16%" left="72%" color="cyan" />
            <DataValue value={latestData?.TI_402A} top="31%" left="72%" color="cyan" />
            <DataValue value={latestData?.PI_2002B} top="80%" left="47.5%" />
            <DataValue value={latestData?.PI_2001B} top="68%" left="45.5%" />
            <DataValue value={latestData?.S_401B} top="66%" left="62.5%" />
            <DataValue value={latestData?.TI_401B} top="66%" left="72%" color="cyan" />
            <DataValue value={latestData?.TI_402B} top="81%" left="72%" color="cyan" />
          </>
        )}

        {/* --- RECTIFICATION OVERLAYS --- */}
        {currentView === "rectification" && (
          <>
            <DataValue value={latestData?.FI_101} top="10%" left="31%" />
            <DataValue value={latestData?.FI_102} top="19%" left="31%" />
            <DataValue value={latestData?.FI_103} top="29%" left="31%" />
            <DataValue value={latestData?.TI_01} top="77%" left="36%" color="cyan" />
            <DataValue value={latestData?.PI_01} top="24.5%" left="74%" />
            <DataValue value={latestData?.PI_02} top="71%" left="58%" />
            <DataValue value={latestData?.POA_01} top="71%" left="89.5%" />
          </>
        )}

        {/* Missing Image Warning Overlay */}
        <div className="absolute inset-0 flex-col items-center justify-center -z-10 group-has-[img[style*='none']]:flex hidden text-center p-8 bg-slate-900">
          <div className="bg-slate-800 p-8 rounded-xl border border-slate-700 shadow-2xl max-w-2xl">
            <Activity className="h-16 w-16 text-yellow-500 mx-auto mb-4 opacity-50" />
            <h3 className="text-2xl font-bold text-white mb-2">Image Background Missing</h3>
            <p className="text-slate-400 mb-6">
              Please save the screenshot for this view to the public directory.
            </p>
            {currentView !== "menu" && (
              <Button variant="outline" className="mt-6 w-full" onClick={() => setCurrentView("menu")}>
                Return to Menu
              </Button>
            )}
          </div>
        </div>

      </div>
      
      <div className="text-xs text-muted-foreground text-center mt-4 bg-muted p-2 rounded">
        <strong>Tip:</strong> You can now add custom dynamic SCADA pages using the "Add Page" wizard!
      </div>

      {/* --- ADD PAGE WIZARD MODAL --- */}
      {isAddingPage && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-950 border border-slate-800 shadow-2xl shadow-indigo-500/20 rounded-2xl w-full max-w-5xl overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Header */}
            <div className="p-5 border-b border-white/5 flex justify-between items-center bg-black/40">
              <h2 className="text-2xl font-bold text-white flex items-center tracking-tight">
                {wizardStep === 1 ? <Upload className="mr-3 text-indigo-400" /> : <MousePointerClick className="mr-3 text-purple-400" />}
                <span className="bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                  Image Registration: {wizardStep === 1 ? "Upload & Name" : "Map Data Points"}
                </span>
              </h2>
              <button onClick={() => setIsAddingPage(false)} className="text-slate-500 hover:text-white transition-colors bg-white/5 hover:bg-white/10 p-2 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* Body */}
            <div className="flex-1 overflow-auto p-6 flex flex-col gap-6 bg-gradient-to-b from-slate-900/50 to-black/50">
              {wizardStep === 1 ? (
                <div className="flex flex-col gap-8 max-w-lg mx-auto w-full mt-8">
                  <div className="space-y-3">
                    <label className="block text-sm font-semibold text-slate-300 uppercase tracking-wider">Page Name</label>
                    <input 
                      type="text" 
                      value={newPageName} 
                      onChange={e => setNewPageName(e.target.value)} 
                      placeholder="e.g. Substation Alpha"
                      className="w-full bg-black/50 border border-slate-700 rounded-xl p-4 text-white text-lg focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/50 transition-all placeholder:text-slate-600 shadow-inner"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="block text-sm font-semibold text-slate-300 uppercase tracking-wider">Background Image</label>
                    <div className="border-2 border-dashed border-slate-700 hover:border-indigo-500/50 rounded-2xl p-8 text-center hover:bg-indigo-500/5 transition-all cursor-pointer relative group overflow-hidden shadow-inner">
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                      {uploadedImage ? (
                        <div className="space-y-4">
                          <img src={uploadedImage} alt="Preview" className="max-h-56 mx-auto rounded-lg shadow-2xl border border-white/10 group-hover:scale-[1.02] transition-transform duration-500" />
                          <div className="inline-flex items-center gap-2 text-green-400 font-medium text-sm bg-green-500/10 px-3 py-1 rounded-full">
                            <Activity className="w-4 h-4" /> Image Ready
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-4 py-8">
                          <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center mx-auto group-hover:scale-110 group-hover:bg-indigo-900/30 transition-all duration-300 shadow-lg">
                            <Upload className="w-10 h-10 text-slate-500 group-hover:text-indigo-400 transition-colors" />
                          </div>
                          <div>
                            <p className="text-slate-300 font-medium text-lg">Click or drag image to upload</p>
                            <p className="text-slate-500 text-sm mt-1">Supports JPG, PNG, WebP, GIF, BMP, TIFF, SVG</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col lg:flex-row gap-6 h-[65vh]">
                  {/* Sidebar */}
                  <div className="w-full lg:w-80 flex flex-col gap-5 bg-black/60 p-5 rounded-2xl border border-white/10 shadow-xl">
                    <div>
                      <h3 className="text-lg font-bold text-white mb-1">Select Data Key</h3>
                      <p className="text-xs text-slate-400 mb-4">Choose a telemetry key and click on the image canvas to place it.</p>
                      <select 
                        value={selectedKey} 
                        onChange={e => setSelectedKey(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl p-3 focus:ring-2 focus:ring-purple-500 outline-none shadow-inner"
                      >
                        {availableKeys.map(k => <option key={k} value={k}>{k}</option>)}
                      </select>
                    </div>
                    
                    <div className="flex-1 overflow-hidden flex flex-col mt-2">
                      <div className="flex items-center justify-between mb-3 border-b border-white/10 pb-2">
                        <h4 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Placed Labels</h4>
                        <span className="bg-purple-500/20 text-purple-300 text-xs px-2 py-0.5 rounded-full font-bold">{newMappings.length}</span>
                      </div>
                      
                      <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                        {newMappings.length === 0 ? (
                          <div className="text-center text-slate-500 text-sm py-8 italic bg-white/5 rounded-xl border border-dashed border-white/10">No labels placed yet.</div>
                        ) : (
                          newMappings.map((m, i) => (
                            <div key={i} className="flex items-center justify-between bg-slate-800/80 hover:bg-slate-800 p-3 rounded-xl border border-slate-700 shadow-sm transition-colors group">
                              <div className="flex flex-col flex-1 w-full">
                                <div className="flex justify-between items-center w-full">
                                  <span className="text-sm font-mono font-bold text-cyan-400">{m.key}</span>
                                  <button onClick={() => removeMapping(i)} className="text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 p-1.5 rounded-lg opacity-50 group-hover:opacity-100 transition-all">
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                                <div className="flex justify-between items-center mt-1">
                                  <span className="text-[10px] text-slate-400 font-mono">X:{m.left} Y:{m.top}</span>
                                </div>
                                <div className="flex items-center gap-2 mt-2 w-full">
                                  <span className="text-[10px] text-slate-400">Size:</span>
                                  <input 
                                    type="range" 
                                    min="0.5" max="2" step="0.1" 
                                    value={m.size || 1} 
                                    onChange={(e) => {
                                      const val = parseFloat(e.target.value);
                                      setNewMappings(prev => {
                                        const next = [...prev];
                                        next[i] = { ...next[i], size: val };
                                        return next;
                                      });
                                    }}
                                    className="flex-1 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                                  />
                                  <span className="text-[10px] text-slate-400 w-6 font-mono text-right">{(m.size || 1).toFixed(1)}x</span>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {/* Canvas */}
                  <div 
                    className="flex-1 bg-black rounded-2xl border-4 border-slate-800 overflow-hidden relative group shadow-[inset_0_0_50px_rgba(0,0,0,0.8)]" 
                    onClick={handleImageClick}
                    onMouseMove={handleCanvasMouseMove}
                    onMouseUp={handleCanvasMouseUp}
                    onMouseLeave={handleCanvasMouseUp}
                    style={{ cursor: draggingIndex !== null ? 'grabbing' : 'crosshair' }}
                  >
                    <img src={uploadedImage!} alt="Canvas" className="w-full h-full object-fill pointer-events-none select-none" draggable={false} />
                    <div className="absolute inset-0 bg-purple-500/5 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity" />
                    
                    {/* Crosshair guidelines on hover could be added here, but simple crosshair cursor is enough for now */}
                    
                    {newMappings.map((m, i) => (
                      <DataValue 
                        key={`map-${i}`} 
                        value={latestData?.[m.key] || "123.45"} 
                        top={m.top} 
                        left={m.left} 
                        color={m.color} 
                        size={m.size || 1}
                        isDraggable={true}
                        onMouseDown={(e) => {
                          e.stopPropagation();
                          setDraggingIndex(i);
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            {/* Footer */}
            <div className="p-5 border-t border-white/5 flex flex-col gap-3 bg-black/40">
              {saveError && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-2 rounded-lg">
                  {saveError}
                </div>
              )}
              <div className="flex justify-end gap-4">
              <Button variant="ghost" onClick={() => setIsAddingPage(false)} className="text-slate-300 hover:text-white hover:bg-white/10">Cancel</Button>
              {wizardStep === 1 ? (
                <Button 
                  onClick={() => setWizardStep(2)} 
                  disabled={!newPageName || !uploadedFile}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/30 px-6 py-5 rounded-xl disabled:opacity-50 disabled:shadow-none"
                >
                  Next Step <ArrowLeft className="w-4 h-4 ml-2 rotate-180" />
                </Button>
              ) : (
                <Button 
                  onClick={saveCustomPage}
                  className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-bold shadow-lg shadow-green-500/30 px-8 py-5 rounded-xl transition-all hover:scale-105"
                >
                  <Save className="w-5 h-5 mr-2" /> Save SCADA Page
                </Button>
              )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
