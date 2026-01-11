import React, { useState, useEffect } from 'react';
import { Scale, Zap, DollarSign, Users, TrendingUp, AlertCircle, CheckCircle, XCircle, GitBranch, Cloud, Database, Code, Layers } from 'lucide-react';

export default function TechChoices() {
  const [category, setCategory] = useState('apis');
  const [option1, setOption1] = useState('');
  const [option2, setOption2] = useState('');
  const [constraints, setConstraints] = useState('');
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [savedComparisons, setSavedComparisons] = useState([]);

  const categories = [
    { id: 'apis', name: 'APIs & Services', icon: Zap, example: 'Stripe vs PayPal' },
    { id: 'cloud', name: 'Cloud Services', icon: Cloud, example: 'AWS Lambda vs Google Cloud Functions' },
    { id: 'databases', name: 'Databases', icon: Database, example: 'PostgreSQL vs MongoDB' },
    { id: 'frameworks', name: 'Frameworks', icon: Code, example: 'React vs Vue' },
    { id: 'stack', name: 'Tech Stacks', icon: Layers, example: 'MERN vs MEAN' }
  ];

  useEffect(() => {
    loadSavedComparisons();
  }, []);

  const loadSavedComparisons = async () => {
    try {
      const keys = await window.storage.list('comparison:', false);
      if (keys && keys.keys) {
        const comparisons = await Promise.all(
          keys.keys.slice(0, 5).map(async (key) => {
            try {
              const result = await window.storage.get(key, false);
              return result ? JSON.parse(result.value) : null;
            } catch {
              return null;
            }
          })
        );
        setSavedComparisons(comparisons.filter(Boolean));
      }
    } catch (err) {
      console.log('No saved comparisons yet');
    }
  };

  const saveComparison = async (comparisonData) => {
    try {
      const key = `comparison:${Date.now()}`;
      const data = {
        ...comparisonData,
        timestamp: new Date().toISOString()
      };
      await window.storage.set(key, JSON.stringify(data), false);
      await loadSavedComparisons();
    } catch (err) {
      console.error('Failed to save comparison:', err);
    }
  };

  const compareOptions = async () => {
    if (!option1 || !option2) {
      setError('Please enter both options to compare');
      return;
    }

    setLoading(true);
    setError('');
    setComparison(null);

    try {
      const prompt = `You are a technical advisor helping developers choose between technologies. Compare these two options and provide a detailed analysis.

Category: ${categories.find(c => c.id === category).name}
Option 1: ${option1}
Option 2: ${option2}
${constraints ? `Constraints/Requirements: ${constraints}` : ''}

Provide your response ONLY as a JSON object with this exact structure:
{
  "option1": {
    "name": "${option1}",
    "pros": ["pro 1", "pro 2", "pro 3"],
    "cons": ["con 1", "con 2", "con 3"],
    "bestFor": ["use case 1", "use case 2"]
  },
  "option2": {
    "name": "${option2}",
    "pros": ["pro 1", "pro 2", "pro 3"],
    "cons": ["con 1", "con 2", "con 3"],
    "bestFor": ["use case 1", "use case 2"]
  },
  "keyDifferences": [
    {"aspect": "Performance", "option1": "description", "option2": "description"},
    {"aspect": "Cost", "option1": "description", "option2": "description"},
    {"aspect": "Learning Curve", "option1": "description", "option2": "description"}
  ],
  "recommendation": "Based on the constraints provided, here's the recommendation...",
  "considerations": ["consideration 1", "consideration 2", "consideration 3"]
}

Return ONLY the JSON object, no markdown formatting, no preamble.`;

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 2000,
          messages: [{ role: 'user', content: prompt }]
        })
      });

      const data = await response.json();
      const textContent = data.content.find(c => c.type === 'text')?.text || '';
      
      const cleanJson = textContent.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const parsedComparison = JSON.parse(cleanJson);
      
      setComparison(parsedComparison);
      await saveComparison({
        category,
        option1,
        option2,
        constraints,
        result: parsedComparison
      });
    } catch (err) {
      setError('Failed to generate comparison. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadPreviousComparison = (saved) => {
    setCategory(saved.category);
    setOption1(saved.option1);
    setOption2(saved.option2);
    setConstraints(saved.constraints || '');
    setComparison(saved.result);
  };

  const CategoryIcon = categories.find(c => c.id === category)?.icon || Code;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Scale className="w-10 h-10 text-indigo-600" />
            <h1 className="text-4xl font-bold text-gray-900">TechChoices</h1>
          </div>
          <p className="text-gray-600 text-lg">Compare technical options and understand trade-offs to make informed decisions</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Input Panel */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Compare Options</h2>
              
              {/* Category Selection */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-3">Category</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {categories.map((cat) => {
                    const Icon = cat.icon;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => setCategory(cat.id)}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          category === cat.id
                            ? 'border-indigo-600 bg-indigo-50'
                            : 'border-gray-200 hover:border-indigo-300'
                        }`}
                      >
                        <Icon className={`w-6 h-6 mx-auto mb-2 ${category === cat.id ? 'text-indigo-600' : 'text-gray-400'}`} />
                        <div className="text-sm font-medium text-gray-900">{cat.name}</div>
                        <div className="text-xs text-gray-500 mt-1">{cat.example}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Options Input */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Option 1</label>
                  <input
                    type="text"
                    value={option1}
                    onChange={(e) => setOption1(e.target.value)}
                    placeholder="e.g., AWS Lambda"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Option 2</label>
                  <input
                    type="text"
                    value={option2}
                    onChange={(e) => setOption2(e.target.value)}
                    placeholder="e.g., Google Cloud Functions"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Constraints */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Your Requirements & Constraints (Optional)</label>
                <textarea
                  value={constraints}
                  onChange={(e) => setConstraints(e.target.value)}
                  placeholder="e.g., Budget under $500/month, need strong TypeScript support, team has React experience..."
                  rows="3"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-red-800">{error}</p>
                </div>
              )}

              <button
                onClick={compareOptions}
                disabled={loading}
                className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <GitBranch className="w-5 h-5" />
                    Compare Options
                  </>
                )}
              </button>
            </div>

            {/* Comparison Results */}
            {comparison && (
              <div className="mt-6 space-y-6">
                {/* Side by Side Comparison */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Option 1 */}
                  <div className="bg-white rounded-xl shadow-lg p-6">
                    <h3 className="text-xl font-bold text-indigo-600 mb-4">{comparison.option1.name}</h3>
                    
                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <h4 className="font-semibold text-gray-900">Pros</h4>
                      </div>
                      <ul className="space-y-1">
                        {comparison.option1.pros.map((pro, i) => (
                          <li key={i} className="text-gray-700 text-sm pl-7">{pro}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <XCircle className="w-5 h-5 text-red-600" />
                        <h4 className="font-semibold text-gray-900">Cons</h4>
                      </div>
                      <ul className="space-y-1">
                        {comparison.option1.cons.map((con, i) => (
                          <li key={i} className="text-gray-700 text-sm pl-7">{con}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingUp className="w-5 h-5 text-blue-600" />
                        <h4 className="font-semibold text-gray-900">Best For</h4>
                      </div>
                      <ul className="space-y-1">
                        {comparison.option1.bestFor.map((use, i) => (
                          <li key={i} className="text-gray-700 text-sm pl-7">{use}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Option 2 */}
                  <div className="bg-white rounded-xl shadow-lg p-6">
                    <h3 className="text-xl font-bold text-purple-600 mb-4">{comparison.option2.name}</h3>
                    
                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <h4 className="font-semibold text-gray-900">Pros</h4>
                      </div>
                      <ul className="space-y-1">
                        {comparison.option2.pros.map((pro, i) => (
                          <li key={i} className="text-gray-700 text-sm pl-7">{pro}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <XCircle className="w-5 h-5 text-red-600" />
                        <h4 className="font-semibold text-gray-900">Cons</h4>
                      </div>
                      <ul className="space-y-1">
                        {comparison.option2.cons.map((con, i) => (
                          <li key={i} className="text-gray-700 text-sm pl-7">{con}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingUp className="w-5 h-5 text-blue-600" />
                        <h4 className="font-semibold text-gray-900">Best For</h4>
                      </div>
                      <ul className="space-y-1">
                        {comparison.option2.bestFor.map((use, i) => (
                          <li key={i} className="text-gray-700 text-sm pl-7">{use}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Key Differences */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Key Differences</h3>
                  <div className="space-y-4">
                    {comparison.keyDifferences.map((diff, i) => (
                      <div key={i} className="border-l-4 border-indigo-600 pl-4">
                        <h4 className="font-semibold text-gray-900 mb-2">{diff.aspect}</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="font-medium text-indigo-600">{comparison.option1.name}:</span>
                            <span className="text-gray-700"> {diff.option1}</span>
                          </div>
                          <div>
                            <span className="font-medium text-purple-600">{comparison.option2.name}:</span>
                            <span className="text-gray-700"> {diff.option2}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommendation */}
                <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-3">Recommendation</h3>
                  <p className="text-gray-800 mb-4">{comparison.recommendation}</p>
                  
                  <h4 className="font-semibold text-gray-900 mb-2">Additional Considerations:</h4>
                  <ul className="space-y-2">
                    {comparison.considerations.map((consideration, i) => (
                      <li key={i} className="flex items-start gap-2 text-gray-700">
                        <AlertCircle className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
                        <span>{consideration}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar - Recent Comparisons */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Comparisons</h3>
              {savedComparisons.length === 0 ? (
                <p className="text-gray-500 text-sm">No comparisons yet. Start by comparing two options!</p>
              ) : (
                <div className="space-y-3">
                  {savedComparisons.map((saved, i) => (
                    <button
                      key={i}
                      onClick={() => loadPreviousComparison(saved)}
                      className="w-full text-left p-3 bg-gray-50 hover:bg-indigo-50 rounded-lg transition-colors border border-gray-200 hover:border-indigo-300"
                    >
                      <div className="font-medium text-gray-900 text-sm mb-1">
                        {saved.option1} vs {saved.option2}
                      </div>
                      <div className="text-xs text-gray-500">
                        {categories.find(c => c.id === saved.category)?.name}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}