import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#6366f1'];

export default function LogRunCharts({ events }) {
  
  const timelineData = useMemo(() => {
    if (!events || events.length === 0) return [];
    
    const grouped = {};
    for(let i=0; i<24; i++) {
        const hourStr = i.toString().padStart(2, '0') + ":00";
        grouped[i] = { time: hourStr, count: 0, anomalies: 0 };
    }

    events.forEach(evt => {
      const date = new Date(evt.ts);
      const hour = date.getHours(); 
      if (grouped[hour]) {
          grouped[hour].count++;
          if (evt.risk > 0.6) grouped[hour].anomalies++;
      }
    });
    
    return Object.values(grouped);
  }, [events]);

  const resourceData = useMemo(() => {
    if (!events || events.length === 0) return [];

    const grouped = {};
    events.forEach(evt => {
      const key = evt.resource_type || 'unknown';
      if (!grouped[key]) grouped[key] = { name: key, value: 0 };
      grouped[key].value++;
    });
    return Object.values(grouped);
  }, [events]);

  const containerStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
    gap: '20px',
    marginBottom: '30px'
  };

  const cardStyle = {
    backgroundColor: '#1e1b2e',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: '12px',
    padding: '20px',
    height: '350px',
    display: 'flex',
    flexDirection: 'column'
  };

  const titleStyle = {
    color: '#a3a6b1',
    fontSize: '0.85rem',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginBottom: '15px',
    letterSpacing: '0.05em'
  };

  const chartWrapperStyle = {
    flex: 1,
    width: '100%',
    minHeight: 0
  };

  const tooltipStyle = {
    backgroundColor: '#161229',   
    border: '1px solid #333', 
    borderRadius: '8px', 
    color: '#fff',
    fontSize: '0.85rem'
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <h3 style={titleStyle}>Event Volume & Anomalies</h3>
        <div style={chartWrapperStyle}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={timelineData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
              <XAxis dataKey="time" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={tooltipStyle}
                itemStyle={{ color: '#fff' }}   
                cursor={{fill: 'rgba(255,255,255,0.05)'}}
              />
              <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Total Events" />
              <Bar dataKey="anomalies" fill="#ef4444" radius={[4, 4, 0, 0]} name="Anomalies" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={cardStyle}>
        <h3 style={titleStyle}>Resource Distribution</h3>
        <div style={chartWrapperStyle}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={resourceData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
                stroke="none"
              >
                {resourceData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={tooltipStyle}
                itemStyle={{ color: '#fff' }} 
              />
              <Legend verticalAlign="bottom" height={36} wrapperStyle={{color: '#ccc'}}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}