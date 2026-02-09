import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Vision: React.FC = () => {
  const navigate = useNavigate();
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [ocrText, setOcrText] = useState<string>('');
  const [analysis, setAnalysis] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');

  const handleCapture = async () => {
    try {
      setLoading(true);
      setStatus('Capturing screen...');
      // @ts-ignore
      const result = await window.electron.invoke('vision-capture');
      setImageSrc(result);
      setOcrText('');
      setAnalysis('');
      setStatus('Screen captured. Ready to analyze.');
    } catch (error) {
      console.error(error);
      setStatus('Error capturing screen.');
    } finally {
      setLoading(false);
    }
  };

  const handleOCR = async () => {
    if (!imageSrc) return;
    try {
      setLoading(true);
      setStatus('Analyzing text (OCR)...');
      // @ts-ignore
      const text = await window.electron.invoke('vision-ocr', imageSrc);
      setOcrText(text);
      setStatus('Text extracted. Ready for AI context analysis.');
    } catch (error) {
      console.error(error);
      setStatus('Error analyzing text.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeContext = async () => {
    if (!ocrText) return;
    try {
      setLoading(true);
      setStatus('LLM Analyzing Context...');
      
      const prompt = `Analyze the following screen content (OCR Text) and identify any errors, important status indicators, or context I should be aware of. Be concise and tactical.\n\nSCREEN CONTENT:\n${ocrText}`;
      
      // @ts-ignore
      const result = await window.electron.invoke('execute-command', prompt, 'user_vision');
      setAnalysis(result);
      setStatus('Context analysis complete.');
    } catch (error) {
      console.error(error);
      setStatus('Error processing context.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen bg-gray-900 text-green-500 font-mono p-6 overflow-hidden flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 border-b border-green-800 pb-2">
        <h1 className="text-2xl font-bold tracking-wider">E.L.I.T.H // VISUAL INTELLIGENCE</h1>
        <button 
          onClick={() => navigate('/dashboard')}
          className="px-4 py-1 border border-green-700 hover:bg-green-900 transition-colors"
        >[ BACK TO HUD ]</button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex gap-6 overflow-hidden">
        
        {/* Left Panel: Controls & Preview */}
        <div className="w-1/2 flex flex-col gap-4">
          <div className="flex gap-4">
            <button
              onClick={handleCapture}
              disabled={loading}
              className={`flex-1 py-3 border border-green-600 font-bold hover:bg-green-900 transition-all ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {loading ? '[ PROCESSING... ]' : '[ 1. CAPTURE ]'}
            </button>
            <button
              onClick={handleOCR}
              disabled={!imageSrc || loading}
              className={`flex-1 py-3 border border-green-600 font-bold hover:bg-green-900 transition-all ${(!imageSrc || loading) ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              [ 2. EXTRACT TEXT ]
            </button>
            <button
              onClick={handleAnalyzeContext}
              disabled={!ocrText || loading}
              className={`flex-1 py-3 border border-green-600 font-bold hover:bg-green-900 transition-all ${(!ocrText || loading) ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              [ 3. ANALYZE ]
            </button>
          </div>

          <div className="border border-green-800 bg-black p-2 flex-1 relative overflow-hidden flex items-center justify-center">
            {imageSrc ? (
              <img src={imageSrc} alt="Screen Capture" className="max-w-full max-h-full object-contain" />
            ) : (
              <div className="text-green-800 text-center">
                [ NO SIGNAL ]<br/>
                <span className="text-xs">Initiate capture sequence</span>
              </div>
            )}
            
            {/* Status Overlay */}
            <div className="absolute top-2 left-2 bg-black/80 px-2 py-1 text-xs border-l-2 border-green-500">
              STATUS: {status || 'IDLE'}
            </div>
          </div>
        </div>

        {/* Right Panel: Analysis Results */}
        <div className="w-1/2 flex flex-col gap-4">
          
          {/* OCR Raw Text */}
          <div className="flex-1 flex flex-col border border-green-800 bg-black/50 p-4 min-h-0">
            <h2 className="text-sm font-bold mb-2 border-b border-green-900 pb-1 text-green-300">RAW EXTRACTED DATA</h2>
            <div className="flex-1 overflow-auto whitespace-pre-wrap font-mono text-xs text-green-600/80">
              {ocrText || <span className="text-gray-700 italic">No text extracted yet...</span>}
            </div>
          </div>

          {/* AI Analysis */}
          <div className="flex-1 flex flex-col border border-green-500 bg-black/80 p-4 min-h-0 shadow-[0_0_15px_rgba(34,197,94,0.2)]">
            <h2 className="text-sm font-bold mb-2 border-b border-green-500 pb-1 text-green-400">INTELLIGENCE REPORT</h2>
            <div className="flex-1 overflow-auto whitespace-pre-wrap font-mono text-sm text-white">
              {analysis || <span className="text-gray-600 italic">Waiting for analysis...</span>}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Vision;
