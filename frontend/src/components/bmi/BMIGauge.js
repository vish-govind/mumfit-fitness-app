import React from 'react';
import { PieChart, Pie, Cell, Customized } from 'recharts';
import './bmi.css';

// BMI CATEGORY COLORS
const COLORS = ['#80b8dd', '#0aad4e', '#F39C12', '#E74C3C'];

// BMI RANGES
const data = [
  { name: 'Underweight', value: 18.5 },
  { name: 'Normal', value: 6.4 },
  { name: 'Overweight', value: 5 },
  { name: 'Obese', value: 10 }
];

// POINTER SETTINGS
const Needle = ({ value, cx, cy, radius, color}) => {
  const clampedValue = Math.min(Math.max(value, 0), 40);
  const angle = 180 - (clampedValue / 40) * 180;
  const rad = (Math.PI / 180) * angle;

  const x = cx + radius * Math.cos(rad);
  const y = cy - radius * Math.sin(rad);

  return (
     <>
     <circle cx={x} cy={y} r={7} fill={color} stroke="#fff" strokeWidth={3} />
      <circle cx={x} cy={y} r={2} fill="#fff" />
     </>
    
  );
};

function BMIGauge({ bmi }) {

  const getCategory = () => {
    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25) return 'Normal';
    if (bmi < 30) return 'Overweight';
    return 'Obese';
  };

  const getColor = () => {
    if (bmi < 18.5) return '#80b8dd';
    if (bmi < 25) return '#0aad4e';
    if (bmi < 30) return '#F39C12';
    return '#E74C3C';
  };

  return (
    <div className="bmi-gauge-card">

       {/* GAUGE SETTINGS - USES PIE CHART FROM RECHART REACT LIBRARY*/}
      <PieChart width={260} height={180}>
        <Pie
          data={data}
          startAngle={180}
          endAngle={0}
          cx={130}
          cy={130}
          innerRadius={88}
          outerRadius={100}
          dataKey="value"
          cornerRadius={5}
        >
          {data.map((entry, index) => (
            <Cell key={index} fill={COLORS[index]} />
          ))}
        </Pie>

        <Customized
          component={() => <Needle value={bmi} cx={130} cy={130} radius={96} color={getColor()} />}
        />
      </PieChart>

      {/* CENTER TEXT */}
      <div className="bmi-center-text">
        <h2 style={{ color: getColor() }}>{bmi}</h2>
        <p style={{ color: getColor() }}>{getCategory()}</p>
        <div className="bmi-range">
          Healthy BMI range: 18.5 – 24.9
        </div>

      </div>

    </div>
  );
}

export default BMIGauge;