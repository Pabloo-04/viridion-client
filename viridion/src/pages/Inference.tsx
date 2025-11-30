import { useState } from 'react';
import { Brain, Droplets, RefreshCw, AlertCircle, CheckCircle, Sparkles } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { getWateringPrediction } from '../services/sensorService';
import type { WateringPredictionResponse } from '../services/sensorService';

const Inference = () => {
  const [selectedPlantId, setSelectedPlantId] = useState<string>('plant1');
  const [prediction, setPrediction] = useState<WateringPredictionResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPrediction = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await getWateringPrediction(selectedPlantId);
      console.log('Watering prediction:', result);
      setPrediction(result);
    } catch (err) {
      console.error('Failed to fetch prediction:', err);
      setError('Failed to fetch watering recommendation. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600';
    if (confidence >= 0.6) return 'text-yellow-600';
    return 'text-orange-600';
  };

  const getConfidenceBgColor = (confidence: number) => {
    if (confidence >= 0.8) return 'bg-green-500';
    if (confidence >= 0.6) return 'bg-yellow-500';
    return 'bg-orange-500';
  };

  return (
    <>
      <PageHeader
        title="AI Watering Recommendations"
        subtitle="Get intelligent watering suggestions powered by machine learning"
      />

      <div className="px-6 pb-6">
        <div className="max-w-4xl mx-auto">

          {/* Control Panel */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <div className="flex items-center mb-4">
              <Brain className="w-6 h-6 text-purple-600 mr-2" />
              <h3 className="text-xl font-semibold text-gray-800">Get Recommendation</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Plant Selector */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Plant
                </label>
                <select
                  value={selectedPlantId}
                  onChange={(e) => setSelectedPlantId(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-700 font-medium hover:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="plant1">Plant 1</option>
                  <option value="plant2">Plant 2</option>
                </select>
              </div>

              {/* Analyze Button */}
              <div className="flex items-end">
                <button
                  onClick={fetchPrediction}
                  disabled={isLoading}
                  className={`w-full px-6 py-3 rounded-lg font-semibold text-white transition-colors flex items-center justify-center space-x-2 ${
                    isLoading
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  {isLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-5 h-5" />
                      <span>Get AI Recommendation</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4 flex items-center text-red-700">
                <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Prediction Results */}
          {prediction && !isLoading && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center mb-6">
                <Sparkles className="w-6 h-6 text-purple-600 mr-2" />
                <h3 className="text-xl font-semibold text-gray-800">AI Recommendation</h3>
              </div>

              {/* Main Recommendation Card */}
              <div className={`border-2 rounded-xl p-6 mb-6 ${
                prediction.should_water
                  ? 'bg-blue-50 border-blue-300'
                  : 'bg-green-50 border-green-300'
              }`}>
                <div className="flex items-start space-x-4">
                  <div className={`flex-shrink-0 w-16 h-16 rounded-full flex items-center justify-center ${
                    prediction.should_water ? 'bg-blue-500' : 'bg-green-500'
                  }`}>
                    {prediction.should_water ? (
                      <Droplets className="w-8 h-8 text-white" />
                    ) : (
                      <CheckCircle className="w-8 h-8 text-white" />
                    )}
                  </div>

                  <div className="flex-1">
                    <h4 className={`text-2xl font-bold mb-2 ${
                      prediction.should_water ? 'text-blue-800' : 'text-green-800'
                    }`}>
                      {prediction.should_water ? 'Watering Recommended' : 'No Watering Needed'}
                    </h4>
                    <p className={`text-lg ${
                      prediction.should_water ? 'text-blue-700' : 'text-green-700'
                    }`}>
                      {prediction.should_water
                        ? `Your ${selectedPlantId === 'plant1' ? 'Plant 1' : 'Plant 2'} would benefit from watering.`
                        : `Your ${selectedPlantId === 'plant1' ? 'Plant 1' : 'Plant 2'} has adequate moisture.`
                      }
                    </p>
                  </div>
                </div>
              </div>

              {/* Confidence Score */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-gray-800">Confidence Level</h4>
                  <span className={`text-2xl font-bold ${getConfidenceColor(prediction.confidence)}`}>
                    {(prediction.confidence * 100).toFixed(1)}%
                  </span>
                </div>

                <div className="w-full bg-gray-200 rounded-full h-4">
                  <div
                    className={`h-4 rounded-full transition-all duration-500 ${getConfidenceBgColor(prediction.confidence)}`}
                    style={{ width: `${prediction.confidence * 100}%` }}
                  ></div>
                </div>

                <p className="text-sm text-gray-600 mt-2">
                  {prediction.confidence >= 0.8 && 'High confidence - Very reliable recommendation'}
                  {prediction.confidence >= 0.6 && prediction.confidence < 0.8 && 'Medium confidence - Fairly reliable recommendation'}
                  {prediction.confidence < 0.6 && 'Lower confidence - Consider additional factors'}
                </p>
              </div>

              {/* Model Information */}
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Prediction Model</p>
                    <p className="text-lg font-semibold text-gray-800 capitalize">
                      {prediction.method.replace(/_/g, ' ')}
                    </p>
                  </div>
                  <Brain className="w-8 h-8 text-purple-500" />
                </div>
              </div>

              {/* Action Suggestion */}
              {prediction.should_water && (
                <div className="mt-6 bg-blue-100 border border-blue-300 rounded-lg p-4">
                  <h4 className="font-semibold text-blue-800 mb-2 flex items-center">
                    <Droplets className="w-5 h-5 mr-2" />
                    Suggested Action
                  </h4>
                  <p className="text-blue-700">
                    Navigate to the Dashboard to activate watering for this plant. The recommended duration
                    can be adjusted based on your plant's specific needs.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Empty State */}
          {!prediction && !isLoading && !error && (
            <div className="bg-white rounded-xl shadow-lg p-12 text-center">
              <Brain className="w-20 h-20 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-medium text-gray-600 mb-2">No Recommendation Yet</h3>
              <p className="text-gray-500">
                Select a plant and click "Get AI Recommendation" to receive intelligent watering suggestions
              </p>
            </div>
          )}

          {/* Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-xl shadow-lg p-6">
              <Brain className="w-12 h-12 mb-3 opacity-90" />
              <h4 className="font-bold text-lg mb-2">XGBoost Model</h4>
              <p className="text-purple-100 text-sm">
                Advanced gradient boosting algorithm trained on sensor data and plant health metrics
              </p>
            </div>

            <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl shadow-lg p-6">
              <Droplets className="w-12 h-12 mb-3 opacity-90" />
              <h4 className="font-bold text-lg mb-2">Smart Decisions</h4>
              <p className="text-blue-100 text-sm">
                Analyzes soil moisture, temperature, humidity, and historical patterns
              </p>
            </div>

            <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-xl shadow-lg p-6">
              <Sparkles className="w-12 h-12 mb-3 opacity-90" />
              <h4 className="font-bold text-lg mb-2">Optimized Care</h4>
              <p className="text-emerald-100 text-sm">
                Prevent over-watering and under-watering with data-driven recommendations
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Inference;
