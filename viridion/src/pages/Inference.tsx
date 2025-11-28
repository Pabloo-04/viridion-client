import { useState } from 'react';
import { Brain, Camera, Upload, AlertCircle, CheckCircle, Info, Sparkles } from 'lucide-react';
import PageHeader from '../components/PageHeader';
interface PredictionResult {
condition: string;
confidence: number;
recommendations: string[];
severity: 'healthy' | 'warning' | 'critical';
}
const Inference = () => {
const [selectedImage, setSelectedImage] = useState<string | null>(null);
const [isAnalyzing, setIsAnalyzing] = useState(false);
const [prediction, setPrediction] = useState<PredictionResult | null>(null);
const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
const file = event.target.files?.[0];
if (file) {
const reader = new FileReader();
reader.onloadend = () => {
setSelectedImage(reader.result as string);
setPrediction(null);
};
reader.readAsDataURL(file);
}
};
const analyzePlant = async () => {
if (!selectedImage) return;
setIsAnalyzing(true);

// Simulate AI analysis
await new Promise(resolve => setTimeout(resolve, 2500));

// Mock prediction result
const mockPrediction: PredictionResult = {
  condition: 'Leaf Spot Disease Detected',
  confidence: 87.5,
  severity: 'warning',
  recommendations: [
    'Remove affected leaves to prevent spread',
    'Apply organic fungicide treatment',
    'Reduce watering frequency to avoid moisture buildup',
    'Ensure proper air circulation around the plant',
    'Monitor daily for next 7-10 days'
  ]
};

setPrediction(mockPrediction);
setIsAnalyzing(false);
};
const getSeverityColor = (severity: string) => {
switch (severity) {
case 'healthy':
return 'bg-green-100 text-green-800 border-green-300';
case 'warning':
return 'bg-yellow-100 text-yellow-800 border-yellow-300';
case 'critical':
return 'bg-red-100 text-red-800 border-red-300';
default:
return 'bg-gray-100 text-gray-800 border-gray-300';
}
};
const getSeverityIcon = (severity: string) => {
switch (severity) {
case 'healthy':
return <CheckCircle className="w-6 h-6" />;
case 'warning':
return <AlertCircle className="w-6 h-6" />;
case 'critical':
return <AlertCircle className="w-6 h-6" />;
default:
return <Info className="w-6 h-6" />;
}
};
return (
<>
<PageHeader 
     title="AI Plant Analysis" 
     subtitle="Upload plant images for intelligent health diagnosis" 
   />
  <div className="px-6 pb-6">
    <div className="max-w-6xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upload Section */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center space-x-3 mb-6">
            <Camera className="w-6 h-6 text-emerald-600" />
            <h3 className="text-xl font-medium text-gray-800">Upload Plant Image</h3>
          </div>

          <div className="border-3 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-emerald-500 transition-colors">
            {!selectedImage ? (
              <label className="cursor-pointer block">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 font-medium mb-2">Click to upload an image</p>
                <p className="text-sm text-gray-500">PNG, JPG up to 10MB</p>
              </label>
            ) : (
              <div>
                <img
                  src={selectedImage}
                  alt="Selected plant"
                  className="max-w-full h-auto rounded-lg mb-4 mx-auto"
                  style={{ maxHeight: '400px' }}
                />
                <label className="cursor-pointer inline-block">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <span className="text-emerald-600 hover:text-emerald-700 font-medium">
                    Change Image
                  </span>
                </label>
              </div>
            )}
          </div>

          {selectedImage && !isAnalyzing && !prediction && (
            <button
              onClick={analyzePlant}
              className="w-full mt-6 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-4 rounded-lg flex items-center justify-center space-x-2 transition-colors shadow-md text-lg font-medium"
            >
              <Brain className="w-6 h-6" />
              <span>Analyze Plant Health</span>
            </button>
          )}

          {isAnalyzing && (
            <div className="mt-6 text-center">
              <div className="inline-flex items-center space-x-3 bg-emerald-50 px-6 py-4 rounded-lg">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-emerald-600"></div>
                <span className="text-emerald-700 font-medium">Analyzing image...</span>
              </div>
            </div>
          )}
        </div>

        {/* Results Section */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center space-x-3 mb-6">
            <Sparkles className="w-6 h-6 text-purple-600" />
            <h3 className="text-xl font-medium text-gray-800">Analysis Results</h3>
          </div>

          {!prediction && !isAnalyzing && (
            <div className="text-center py-12">
              <Brain className="w-20 h-20 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">Upload an image to get started</p>
              <p className="text-gray-400 text-sm mt-2">
                Our AI will analyze your plant's health and provide recommendations
              </p>
            </div>
          )}

          {prediction && (
            <div className="space-y-6">
              {/* Condition Badge */}
              <div className={`border-2 rounded-xl p-4 ${getSeverityColor(prediction.severity)}`}>
                <div className="flex items-center space-x-3">
                  {getSeverityIcon(prediction.severity)}
                  <div className="flex-1">
                    <h4 className="font-bold text-lg">{prediction.condition}</h4>
                    <p className="text-sm opacity-75">Confidence: {prediction.confidence}%</p>
                  </div>
                </div>
              </div>

              {/* Confidence Bar */}
              <div>
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Confidence Level</span>
                  <span className="font-medium">{prediction.confidence}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-emerald-500 to-emerald-600 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${prediction.confidence}%` }}
                  ></div>
                </div>
              </div>

              {/* Recommendations */}
              <div>
                <h4 className="font-medium text-gray-800 mb-3 flex items-center space-x-2">
                  <Info className="w-5 h-5 text-blue-600" />
                  <span>Recommended Actions</span>
                </h4>
                <ul className="space-y-3">
                  {prediction.recommendations.map((rec, index) => (
                    <li key={index} className="flex items-start space-x-3 bg-blue-50 p-3 rounded-lg">
                      <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </span>
                      <span className="text-gray-700 text-sm">{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3 pt-4 border-t">
                <button
                  onClick={() => {
                    setSelectedImage(null);
                    setPrediction(null);
                  }}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-3 rounded-lg transition-colors font-medium"
                >
                  New Analysis
                </button>
                <button className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 rounded-lg transition-colors font-medium">
                  Save Report
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-xl shadow-lg p-6">
          <Brain className="w-12 h-12 mb-3 opacity-90" />
          <h4 className="font-bold text-lg mb-2">AI-Powered</h4>
          <p className="text-emerald-100 text-sm">
            Advanced machine learning models trained on thousands of plant images
          </p>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl shadow-lg p-6">
          <CheckCircle className="w-12 h-12 mb-3 opacity-90" />
          <h4 className="font-bold text-lg mb-2">Accurate Detection</h4>
          <p className="text-blue-100 text-sm">
            Identifies 50+ common plant diseases and health conditions
          </p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-xl shadow-lg p-6">
          <Sparkles className="w-12 h-12 mb-3 opacity-90" />
          <h4 className="font-bold text-lg mb-2">Smart Recommendations</h4>
          <p className="text-purple-100 text-sm">
            Get personalized care tips based on your plant's specific needs
          </p>
        </div>
      </div>
    </div>
  </div>
</>
);
};
export default Inference;