import { useState, useEffect } from 'react'
import './App.css'

function App() {
  // STEP 1: We use useState hook to store our data
  // useState returns an array with two elements:
  // [currentValue, functionToUpdateValue]
  // We're using "array destructuring" to get both values
  
  const [weight, setWeight] = useState('')      // User's weight
  const [height, setHeight] = useState('')      // User's height
  const [bmi, setBmi] = useState(null)          // Calculated BMI value
  const [category, setCategory] = useState('')  // BMI category (Normal, Overweight, etc.)
  const [unitSystem, setUnitSystem] = useState('metric') // 'metric' or 'imperial'
  const [errors, setErrors] = useState({ weight: '', height: '' }) // Error messages
  const [history, setHistory] = useState([]) // Calculation history

  // FEATURE 1: useEffect hook - runs when component mounts or dependencies change
  // This loads saved history from localStorage when the app starts
  useEffect(() => {
    const savedHistory = localStorage.getItem('bmiHistory')
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory))
      } catch (error) {
        console.error('Error loading history:', error)
      }
    }
  }, []) // Empty array means this runs only once when component mounts

  // FEATURE 2: Enhanced Input Validation
  // Validates inputs and shows specific error messages
  const validateInputs = () => {
    const newErrors = { weight: '', height: '' }
    let isValid = true

    // Validate weight
    const weightNum = parseFloat(weight)
    if (!weight || weight.trim() === '') {
      newErrors.weight = 'Weight is required'
      isValid = false
    } else if (isNaN(weightNum) || weightNum <= 0) {
      newErrors.weight = 'Weight must be a positive number'
      isValid = false
    } else if (unitSystem === 'metric' && weightNum > 500) {
      newErrors.weight = 'Weight seems too high (max 500 kg)'
      isValid = false
    } else if (unitSystem === 'imperial' && weightNum > 1100) {
      newErrors.weight = 'Weight seems too high (max 1100 lbs)'
      isValid = false
    }

    // Validate height
    const heightNum = parseFloat(height)
    if (!height || height.trim() === '') {
      newErrors.height = 'Height is required'
      isValid = false
    } else if (isNaN(heightNum) || heightNum <= 0) {
      newErrors.height = 'Height must be a positive number'
      isValid = false
    } else if (unitSystem === 'metric' && heightNum > 250) {
      newErrors.height = 'Height seems too high (max 250 cm)'
      isValid = false
    } else if (unitSystem === 'imperial') {
      // For imperial, height is in feet (e.g., 5.8 for 5'8")
      if (heightNum > 10) {
        newErrors.height = 'Height seems too high (max 10 feet)'
        isValid = false
      }
    }

    setErrors(newErrors)
    return isValid
  }

  // STEP 2: Function to calculate BMI when user clicks the button
  // This is called an "event handler" - it handles user interactions
  const calculateBMI = () => {
    // Clear previous errors
    setErrors({ weight: '', height: '' })

    // Validate inputs first
    if (!validateInputs()) {
      return
    }

    let weightInKg, heightInMeters

    // FEATURE 3: Unit Conversion Logic
    if (unitSystem === 'metric') {
      // Metric: weight in kg, height in cm
      heightInMeters = parseFloat(height) / 100
      weightInKg = parseFloat(weight)
    } else {
      // Imperial: weight in lbs, height in feet (e.g., 5.8 = 5 feet 8 inches)
      weightInKg = parseFloat(weight) * 0.453592 // Convert lbs to kg
      
      // Convert feet to meters (e.g., 5.8 = 5 feet + 8 inches)
      const feet = Math.floor(parseFloat(height))
      const inches = (parseFloat(height) - feet) * 10
      const totalInches = feet * 12 + inches
      heightInMeters = totalInches * 0.0254
    }

    // STEP 3: Calculate BMI using the formula: BMI = weight (kg) / height (m)²
    const calculatedBMI = weightInKg / (heightInMeters * heightInMeters)
    
    // Round to 1 decimal place for cleaner display
    const roundedBMI = parseFloat(calculatedBMI.toFixed(1))
    
    // Update the bmi state with the calculated value
    setBmi(roundedBMI)

    // STEP 4: Determine BMI category based on the calculated value
    // This is called "conditional logic"
    let categoryName = ''
    if (calculatedBMI < 18.5) {
      categoryName = 'Underweight'
    } else if (calculatedBMI >= 18.5 && calculatedBMI < 25) {
      categoryName = 'Normal weight'
    } else if (calculatedBMI >= 25 && calculatedBMI < 30) {
      categoryName = 'Overweight'
    } else {
      categoryName = 'Obese'
    }
    setCategory(categoryName)

    // FEATURE 4: Save to History (localStorage)
    const historyEntry = {
      id: Date.now(), // Unique ID using timestamp
      weight: weight,
      height: height,
      unitSystem: unitSystem,
      bmi: roundedBMI,
      category: categoryName,
      date: new Date().toLocaleString()
    }

    const newHistory = [historyEntry, ...history].slice(0, 10) // Keep last 10 calculations
    setHistory(newHistory)
    
    // Save to localStorage (browser's local storage)
    // localStorage persists data even after closing the browser
    localStorage.setItem('bmiHistory', JSON.stringify(newHistory))
  }

  // STEP 5: Function to reset all values
  const resetCalculator = () => {
    setWeight('')
    setHeight('')
    setBmi(null)
    setCategory('')
    setErrors({ weight: '', height: '' })
  }

  // Function to clear history
  const clearHistory = () => {
    setHistory([])
    localStorage.removeItem('bmiHistory')
  }

  // Function to delete a specific history entry
  const deleteHistoryItem = (id) => {
    const newHistory = history.filter(item => item.id !== id)
    setHistory(newHistory)
    localStorage.setItem('bmiHistory', JSON.stringify(newHistory))
  }

  // Function to switch unit system
  const toggleUnitSystem = () => {
    setUnitSystem(prev => prev === 'metric' ? 'imperial' : 'metric')
    // Clear inputs when switching units to avoid confusion
    setWeight('')
    setHeight('')
    setBmi(null)
    setCategory('')
    setErrors({ weight: '', height: '' })
  }

  // Calculate BMI position for visual chart (0-100%)
  const getBMIPosition = () => {
    if (!bmi) return 0
    // BMI range: 0 to 40 (we'll cap it)
    const bmiValue = Math.min(parseFloat(bmi), 40)
    // Convert to percentage: underweight (0-30%), normal (30-60%), overweight (60-85%), obese (85-100%)
    if (bmiValue < 18.5) {
      return (bmiValue / 18.5) * 30 // 0-30% range
    } else if (bmiValue < 25) {
      return 30 + ((bmiValue - 18.5) / 6.5) * 30 // 30-60% range
    } else if (bmiValue < 30) {
      return 60 + ((bmiValue - 25) / 5) * 25 // 60-85% range
    } else {
      return 85 + Math.min((bmiValue - 30) / 10, 1) * 15 // 85-100% range
    }
  }

  // Get color based on BMI category
  const getBMIColor = () => {
    if (!bmi) return '#667eea'
    const bmiValue = parseFloat(bmi)
    if (bmiValue < 18.5) return '#2196f3'
    if (bmiValue < 25) return '#4caf50'
    if (bmiValue < 30) return '#ff9800'
    return '#f44336'
  }

  return (
    <div className="app">
      {/* Creative Background Elements */}
      <div className="floating-shapes">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
        <div className="shape shape-3"></div>
        <div className="shape shape-4"></div>
        <div className="shape shape-5"></div>
      </div>
      
      <div className="calculator-container">
        <h1>BMI Calculator</h1>
        <p className="subtitle">Calculate your Body Mass Index</p>

        {/* FEATURE 3: Unit System Toggle */}
        <div className="unit-toggle">
          <button
            className={`unit-btn ${unitSystem === 'metric' ? 'active' : ''}`}
            onClick={() => unitSystem !== 'metric' && toggleUnitSystem()}
          >
            Metric (kg/cm)
          </button>
          <button
            className={`unit-btn ${unitSystem === 'imperial' ? 'active' : ''}`}
            onClick={() => unitSystem !== 'imperial' && toggleUnitSystem()}
          >
            Imperial (lbs/ft)
          </button>
        </div>

        {/* STEP 6: Input fields for weight and height */}
        {/* 
          We use "controlled components" in React:
          - value={weight} connects the input to our state
          - onChange updates the state when user types
          - This creates a "two-way data binding"
        */}
        <div className="input-group">
          <label htmlFor="weight">
            Weight ({unitSystem === 'metric' ? 'kg' : 'lbs'}):
          </label>
          <input
            id="weight"
            type="number"
            value={weight}
            onChange={(e) => {
              setWeight(e.target.value)
              // Clear error when user starts typing
              if (errors.weight) {
                setErrors(prev => ({ ...prev, weight: '' }))
              }
            }}
            placeholder={unitSystem === 'metric' ? 'Enter weight in kilograms' : 'Enter weight in pounds'}
            min="1"
            step="0.1"
            className={errors.weight ? 'error' : ''}
          />
          {/* FEATURE 1: Display error message */}
          {errors.weight && <span className="error-message">{errors.weight}</span>}
        </div>

        <div className="input-group">
          <label htmlFor="height">
            Height ({unitSystem === 'metric' ? 'cm' : 'ft'}):
          </label>
          <input
            id="height"
            type="number"
            value={height}
            onChange={(e) => {
              setHeight(e.target.value)
              // Clear error when user starts typing
              if (errors.height) {
                setErrors(prev => ({ ...prev, height: '' }))
              }
            }}
            placeholder={unitSystem === 'metric' ? 'Enter height in centimeters' : 'Enter height in feet (e.g., 5.8 for 5\'8")'}
            min="1"
            step={unitSystem === 'metric' ? '0.1' : '0.1'}
            className={errors.height ? 'error' : ''}
          />
          {/* FEATURE 1: Display error message */}
          {errors.height && <span className="error-message">{errors.height}</span>}
          {unitSystem === 'imperial' && (
            <small className="help-text">Enter as decimal: 5.8 = 5 feet 8 inches</small>
          )}
        </div>

        {/* STEP 7: Buttons to calculate or reset */}
        {/* 
          onClick is an event listener - when clicked, it calls our function
          We can use inline arrow functions or function names
        */}
        <div className="button-group">
          <button onClick={calculateBMI} className="btn btn-calculate">
            Calculate BMI
          </button>
          <button onClick={resetCalculator} className="btn btn-reset">
            Reset
          </button>
        </div>

        {/* STEP 8: Display results using conditional rendering */}
        {/* 
          {bmi && ...} means "only show this if bmi is truthy (not null/empty)"
          This is called "conditional rendering" - showing content based on conditions
        */}
        {bmi && (
          <div className="result">
            <h2>Your BMI Results</h2>
            
            {/* FEATURE 4: Visual BMI Chart */}
            <div className="bmi-chart">
              <div className="chart-scale">
                <div className="scale-segment" style={{ background: '#e3f2fd', width: '30%' }}>
                  <span>Underweight</span>
                </div>
                <div className="scale-segment" style={{ background: '#e8f5e9', width: '30%' }}>
                  <span>Normal</span>
                </div>
                <div className="scale-segment" style={{ background: '#fff3e0', width: '25%' }}>
                  <span>Overweight</span>
                </div>
                <div className="scale-segment" style={{ background: '#ffebee', width: '15%' }}>
                  <span>Obese</span>
                </div>
              </div>
              <div 
                className="bmi-indicator" 
                style={{ 
                  left: `${getBMIPosition()}%`,
                  background: getBMIColor()
                }}
                title={`BMI: ${bmi}`}
              >
                <div className="indicator-dot"></div>
                <div className="indicator-value">{bmi}</div>
              </div>
            </div>

            <div className="bmi-value">{bmi}</div>
            <div className={`bmi-category category-${category.toLowerCase().replace(' ', '-')}`}>
              {category}
            </div>
            <div className="bmi-info">
              <p><strong>BMI Categories:</strong></p>
              <ul>
                <li>Underweight: &lt; 18.5</li>
                <li>Normal weight: 18.5 - 24.9</li>
                <li>Overweight: 25 - 29.9</li>
                <li>Obese: ≥ 30</li>
              </ul>
            </div>
          </div>
        )}

        {/* FEATURE 4: Calculation History */}
        {history.length > 0 && (
          <div className="history-section">
            <div className="history-header">
              <h3>Calculation History</h3>
              <button onClick={clearHistory} className="btn-clear-history">
                Clear All
              </button>
            </div>
            <div className="history-list">
              {history.map((item) => (
                <div key={item.id} className="history-item">
                  <div className="history-content">
                    <div className="history-bmi">{item.bmi}</div>
                    <div className="history-details">
                      <span>
                        {item.weight} {item.unitSystem === 'metric' ? 'kg' : 'lbs'} /{' '}
                        {item.height} {item.unitSystem === 'metric' ? 'cm' : 'ft'}
                      </span>
                      <span className="history-category">{item.category}</span>
                      <span className="history-date">{item.date}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteHistoryItem(item.id)}
                    className="btn-delete"
                    title="Delete"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App



