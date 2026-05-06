import React, { useEffect, useState } from 'react';
import { Users, Activity, Camera, ShieldAlert, Zap, History, Maximize } from 'lucide-react';

const App = () => {

  const [realTimeData, setRealTimeData] = useState({
    count: 0, 
    fps: 0, 
    detections: [], 
    timestamp: "--:--:--",
    model: "YOLOv8n" 
  });
        const modelDetails = {
        architecture: "YOLOv8n",
        inputSize: "640x640",
        classes: "Personne",
        device: "CPU", 
        mAP: "89.2%"       // Mets ici ton score de précision d'entraînement
      };



  const [isConnected, setIsConnected] = useState(false);
  const [logs, setLogs] = useState([]);

  const [showIds, setShowIds] = useState(true);
  const [showConfidence, setShowConfidence] = useState(true);

  // 2. Gestion du WebSocket
  useEffect(() => {
    const socket = new WebSocket('ws://localhost:8080'); 

    socket.onopen = () => setIsConnected(true);  
    socket.onclose = () => setIsConnected(false); 

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setRealTimeData(data);

      if (data.count > 0) {
        const newLog = {
          id: Date.now(), 
          time: data.timestamp,
          msg: `Détection : ${data.count} personne(s)`
        };
        setLogs(prev => [newLog, ...prev].slice(0, 10)); // Garde les 10 derniers logs
      }
    };
    
    return () => socket.close();
  }, []);

  // 3. Fonction Fullscreen
  const togglFullscreen = () => {
    const elem = document.getElementById("video-container");
    if (!document.fullscreenElement) {
      elem.requestFullscreen().catch(err => console.log(err));
    } else {
      document.exitFullscreen();
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 p-4 font-sans">
      
      {/* Top Bar */}
      <div className="max-w-7xl mx-auto flex justify-between items-center mb-8 bg-slate-900/50 p-4 rounded-2xl border border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600 rounded-lg shadow-lg shadow-blue-900/50">
            <Camera size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold">Smart Surveillence AI</h1>
            <p className="text-xs text-slate-500 uppercase tracking-widest">Detection & Tracking</p>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="px-4 py-2 bg-slate-800 rounded-xl border border-slate-700 flex items-center gap-2">
            <Zap size={16} className="text-yellow-400" />
            <span className="text-sm font-mono">{realTimeData.fps} FPS</span>
          </div>
          <div className={`px-4 py-2 rounded-xl border flex items-center gap-2 transition-colors ${
  isConnected 
    ? 'bg-green-500/10 border-green-500/20 text-green-400' 
    : 'bg-red-500/10 border-red-500/20 text-red-400'
}`}>
          <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></span>
          <span className="text-sm font-medium">
            {isConnected ? 'System Ready' : 'Serveur Offline'}
          </span>
        </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
        
      
        <div className="lg:col-span-8 space-y-6">
          <div id="video-container" className="relative group aspect-video bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 shadow-2xl flex items-center justify-center">
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
            
            {/* ICI : Remplace par ton <img> FastAPI plus tard */}
            <p className="text-slate-600 font-medium italic text-center">
              flux de video: {realTimeData.model}<br/>
              <span className="text-xs">last update: {realTimeData.timestamp}</span>
            </p>
              
            <button 
              onClick={togglFullscreen}
              className="absolute bottom-4 right-4 bg-slate-700/50 hover:bg-slate-700 text-white px-3 py-1 rounded-lg text-sm transition-opacity opacity-0 group-hover:opacity-100 flex items-center gap-2"
            >
              <Maximize size={18} /> Fullscreen
            </button>
          </div>
         <div className="flex gap-4 mb-2 items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-6 border-2 border-green-500 bg-green-500/20 rounded-sm"></div>
              <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Person</span>
            </div>
          </div>

          <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800">
            <h3 className="flex items-center gap-2 text-sm font-semibold mb-4 text-slate-400">
              <History size={18} /> Recent Logs
            </h3>
            <div className="space-y-2 h-32 overflow-y-auto pr-2 custom-scrollbar">
              {logs.length > 0 ? logs.map(log => (
                <div key={log.id} className="flex justify-between text-xs font-mono p-2 bg-slate-950/50 rounded-lg border border-slate-800/50">
                  <span className="text-blue-400">[{log.time}]</span>
                  <span className="text-slate-300">{log.msg}</span>
                </div>
              )) : (
                <p className="text-slate-600 text-xs italic text-center py-4">No events to display...</p>
              )}
            </div>
          </div>
        </div>

       
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-gradient-to-br from-blue-600 to-blue-800 p-6 rounded-3xl shadow-xl shadow-blue-900/20">
            <div className="flex justify-between items-start mb-4">
              <Users size={32} className="text-blue-100/50" />
              <span className="bg-white/20 px-2 py-1 rounded text-[10px] font-bold">LIVE</span>
            </div>
            <h2 className="text-4xl font-black text-white">{realTimeData.count}</h2>
            <p className="text-blue-100 text-sm opacity-80 uppercase tracking-tighter">Detected Persons</p>
          </div>

          <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-4">
  <p className="text-slate-500 text-xs uppercase font-bold mb-1">Technical Specifications</p>
  
  <div className="space-y-2">
    {[
      { label: "Architecture", value: modelDetails.architecture },
      { label: "Input Size", value: modelDetails.inputSize },
      { label: "Detection", value: modelDetails.classes },
      { label: "Device", value: modelDetails.device },
      { label: "Precision (mAP)", value: modelDetails.mAP, highlight: true }
    ].map((item, idx) => (
      <div key={idx} className="flex justify-between items-center p-2 bg-slate-950/50 rounded-xl border border-slate-800/50">
        <span className="text-xs text-slate-400">{item.label}</span>
        <span className={`text-xs font-mono ${item.highlight ? 'text-green-400' : 'text-blue-400'}`}>
          {item.value}
        </span>
      </div>
    ))}
  </div>


          </div>

          <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800">
            <p className="text-slate-500 text-xs uppercase font-bold mb-4 tracking-widest">Display Options</p>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm">Show IDs</span>
                <button 
                  onClick={() => setShowIds(!showIds)}
                  className={`w-10 h-5 rounded-full transition-colors ${showIds ? 'bg-blue-600' : 'bg-slate-700'}`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full transition-transform ${showIds ? 'translate-x-5' : 'translate-x-1'}`}></div>
                </button>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-sm">Show Confidence Score (%)</span>
                <button 
                  onClick={() => setShowConfidence(!showConfidence)}
                  className={`w-10 h-5 rounded-full transition-colors ${showConfidence ? 'bg-blue-600' : 'bg-slate-700'}`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full transition-transform ${showConfidence ? 'translate-x-5' : 'translate-x-1'}`}></div>
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default App;