import { useState } from 'react';
import { Upload, Brain, Activity, AlertCircle, CheckCircle } from 'lucide-react';
import axios from 'axios';
import './App.css';

function App() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    processFile(selectedFile);
  };

  const processFile = (selectedFile) => {
    if (selectedFile && selectedFile.type.startsWith('image/')) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setPrediction(null);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handlePredict = async () => {
    if (!file) {
      return;
    }

    setIsLoading(true);
    setPrediction(null);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post('http://127.0.0.1:8000/predict/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      console.log("API response:", response.data);
      setPrediction(response.data);
    } catch (error) {
      console.error("Error making prediction:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getConfidenceLevel = (prob) => {
    if (prob > 0.8) return { level: 'High', color: 'text-green-400', icon: CheckCircle };
    if (prob > 0.6) return { level: 'Medium', color: 'text-yellow-400', icon: AlertCircle };
    return { level: 'Low', color: 'text-red-400', icon: AlertCircle };
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-900 to-black border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Brain className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Brain Tumor MRI Classifier
              </h1>
              <p className="text-gray-400 mt-1">
                AI-powered medical imaging analysis using Vision Transformer
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload Section */}
          <div className="space-y-6">
            <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden shadow-2xl">
              <div className="p-6 border-b border-gray-800">
                <h2 className="text-xl font-semibold flex items-center space-x-2">
                  <Upload className="h-5 w-5 text-blue-400" />
                  <span>Upload MRI Scan</span>
                </h2>
                <p className="text-gray-400 mt-1">
                  Drag and drop or click to select an MRI image
                </p>
              </div>

              <div className="p-6">
                <div
                  className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${dragActive
                    ? 'border-blue-400 bg-blue-400/10'
                    : 'border-gray-700 hover:border-gray-600 hover:bg-gray-800/50'
                    }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <input
                    type="file"
                    onChange={handleFileChange}
                    accept="image/*"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />

                  {preview ? (
                    <div className="space-y-4">
                      <img
                        src={preview}
                        alt="MRI Preview"
                        className="mx-auto max-h-64 rounded-lg shadow-lg object-contain"
                      />
                      <div className="text-sm text-gray-400">
                        <p className="font-medium text-white">{file?.name}</p>
                        <p>{(file?.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="mx-auto w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center">
                        <Upload className="h-8 w-8 text-gray-400" />
                      </div>
                      <div>
                        <p className="text-lg font-medium">
                          Drop your MRI scan here
                        </p>
                        <p className="text-gray-400 mt-1">
                          or click to browse files
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  onClick={handlePredict}
                  disabled={isLoading || !file}
                  className={`w-full mt-6 py-3 px-6 rounded-xl font-medium transition-all duration-300 ${isLoading || !file
                    ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-blue-500/25 transform hover:scale-105'
                    }`}
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center space-x-2">
                      <Activity className="h-5 w-5 animate-spin" />
                      <span>Analyzing...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center space-x-2">
                      <Brain className="h-5 w-5" />
                      <span>Classify Tumor</span>
                    </div>
                  )}
                </button>
              </div>
            </div>

            {/* Info Card */}
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
              <h3 className="text-lg font-semibold mb-3 text-blue-400">
                How it works
              </h3>
              <div className="space-y-3 text-sm text-gray-300">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-xs font-bold text-white mt-0.5">
                    1
                  </div>
                  <p>Upload a brain MRI scan in any common image format</p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-xs font-bold text-white mt-0.5">
                    2
                  </div>
                  <p>Our Vision Transformer model analyzes the image</p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-xs font-bold text-white mt-0.5">
                    3
                  </div>
                  <p>Get classification results with confidence scores</p>
                </div>
              </div>
            </div>
          </div>

          {/* Results Section */}
          <div className="space-y-6">
            {prediction ? (
              <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden shadow-2xl">
                <div className="p-6 border-b border-gray-800">
                  <h2 className="text-xl font-semibold flex items-center space-x-2">
                    <Activity className="h-5 w-5 text-green-400" />
                    <span>Classification Results</span>
                  </h2>
                  <p className="text-gray-400 mt-1">
                    AI analysis complete
                  </p>
                </div>

                <div className="p-6">
                  <div className="space-y-4">
                    {Object.entries(prediction)
                      .sort(([, a], [, b]) => b - a)
                      .map(([label, prob], index) => {
                        const confidence = getConfidenceLevel(prob);
                        const IconComponent = confidence.icon;
                        const isHighest = index === 0;

                        return (
                          <div
                            key={label}
                            className={`relative p-4 rounded-xl border transition-all duration-300 ${isHighest
                              ? 'border-blue-500 bg-blue-500/10'
                              : 'border-gray-700 bg-gray-800/50'
                              }`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center space-x-3">
                                <IconComponent className={`h-5 w-5 ${confidence.color}`} />
                                <span className={`font-semibold ${isHighest ? 'text-blue-400' : 'text-white'}`}>
                                  {label.replace(/_/g, ' ')}
                                </span>
                              </div>
                              <div className="text-right">
                                <span className={`text-lg font-bold ${isHighest ? 'text-blue-400' : 'text-white'}`}>
                                  {(prob * 100).toFixed(1)}%
                                </span>
                                <p className={`text-xs ${confidence.color}`}>
                                  {confidence.level} confidence
                                </p>
                              </div>
                            </div>

                            <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
                              <div
                                className={`h-2 rounded-full transition-all duration-1000 ease-out ${isHighest
                                  ? 'bg-gradient-to-r from-blue-500 to-purple-500'
                                  : 'bg-gray-600'
                                  }`}
                                style={{ width: `${prob * 100}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                  </div>

                  {/* Most likely result highlight */}
                  {Object.entries(prediction).length > 0 && (
                    <div className="mt-6 p-4 bg-gradient-to-r from-blue-900/50 to-purple-900/50 rounded-xl border border-blue-800">
                      <div className="flex items-center space-x-2 mb-2">
                        <CheckCircle className="h-5 w-5 text-green-400" />
                        <span className="font-semibold text-green-400">
                          Most Likely Diagnosis
                        </span>
                      </div>
                      <p className="text-white text-lg">
                        {Object.entries(prediction)
                          .sort(([, a], [, b]) => b - a)[0][0]
                          .replace(/_/g, ' ')}
                      </p>
                      <p className="text-gray-300 text-sm mt-1">
                        {(Object.entries(prediction).sort(([, a], [, b]) => b - a)[0][1] * 100).toFixed(1)}% confidence
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-8 text-center">
                <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Brain className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-300 mb-2">
                  Ready for Analysis
                </h3>
                <p className="text-gray-500">
                  Upload an MRI scan to see classification results
                </p>
              </div>
            )}

            {/* Disclaimer */}
            <div className="bg-yellow-900/20 border border-yellow-800 rounded-xl p-4">
              <div className="flex items-start space-x-3">
                <AlertCircle className="h-5 w-5 text-yellow-400 mt-0.5 flex-shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-yellow-400 mb-1">
                    Medical Disclaimer
                  </p>
                  <p className="text-yellow-200">
                    This tool is for research and educational purposes only.
                    Always consult with qualified medical professionals for diagnosis and treatment decisions.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;