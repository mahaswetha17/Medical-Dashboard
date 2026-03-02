import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

export default function BPChart({ dataPoints = [] }) {
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - ((now.getDay() + 6) % 7)); // Monday

  const systolic = new Array(7).fill(null).map(()=>[]);
  const diastolic = new Array(7).fill(null).map(()=>[]);

  dataPoints.forEach(dp => {
    const t = new Date(dp.timestamp);
    const dayIndex = Math.floor((t - startOfWeek) / (24*3600*1000));
    if (dayIndex >= 0 && dayIndex < 7) {
      let s = null, d = null;
      if (typeof dp.value === 'string' && dp.value.includes('/')) {
        const parts = dp.value.split('/').map(p => parseInt(p,10));
        s = parts[0]; d = parts[1];
      } else {
        s = dp.systolic || dp.s;
        d = dp.diastolic || dp.d;
      }
      if (s) systolic[dayIndex].push(s);
      if (d) diastolic[dayIndex].push(d);
    }
  });

  const avg = arr => arr.length ? Math.round(arr.reduce((a,b)=>a+b,0)/arr.length) : null;
  const sData = systolic.map(avg);
  const dData = diastolic.map(avg);

  const chartData = {
    labels: days,
    datasets: [
      { label: 'Systolic', data: sData, borderColor: '#2b8cff', backgroundColor: 'rgba(43,140,255,0.12)', tension: 0.3, pointRadius: 4 },
      { label: 'Diastolic', data: dData, borderColor: '#00c2a8', backgroundColor: 'rgba(0,194,168,0.08)', tension: 0.3, pointRadius: 4 }
    ]
  };

  const options = { responsive: true, scales: { y: { min: 60, max: 140 } }, plugins: { legend: { position: 'top' } } };

  return <div className="chart-wrap"><Line data={chartData} options={options} /></div>;
}
