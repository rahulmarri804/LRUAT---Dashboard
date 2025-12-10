import React, { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client';
import LogRunCharts from '../LogRunCharts'; 
import { ChevronDown, ChevronUp } from 'lucide-react';

export default function LogRunDetail({ run, onBack }) {
  const [events, setEvents] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedRows, setExpandedRows] = useState({});

  useEffect(() => {
    if (run?._id) { 
      loadData();
    }
  }, [run]);

  const loadData = async () => {
    try {
      setLoading(true);
      // Fetch Events and Alerts
      const [eventsData, alertsData] = await Promise.all([
        apiFetch(`/log-runs/${run._id}/events`),
        apiFetch(`/log-runs/${run._id}/alerts`)
      ]);
      
      console.log("Raw Events Data:", eventsData);
      console.log("Raw Alerts Data:", alertsData);

      const getList = (data) => {
        if (Array.isArray(data)) return data;
        if (data && Array.isArray(data.events)) return data.events;
        if (data && Array.isArray(data.data)) return data.data;
        return [];
      };

      const rawEvents = getList(eventsData);
      const rawAlerts = getList(alertsData);

      const riskMap = {};
      rawAlerts.forEach(a => {
        const ts = a.ts || a.createdAt;
        if(ts) {
            const key = new Date(ts).getTime(); 
            riskMap[key] = a.risk || a.score || 0;
        }
      });

      const processedEvents = rawEvents.map(e => ({
        ...e,
        risk: riskMap[new Date(e.ts).getTime()] || 0
      }));

      setEvents(processedEvents);
      setAlerts(rawAlerts);

    } catch (err) {
      console.error("Failed to load details", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleRow = (eventId) => {
    setExpandedRows(prev => ({ ...prev, [eventId]: !prev[eventId] }));
  };

  const totalEvents = events.length;
  const anomalyCount = alerts.length;
  const anomalyRate = totalEvents > 0 ? ((anomalyCount / totalEvents) * 100).toFixed(1) : 0;

  const s = {
    container: { padding: '20px', color: '#f9fafb', animation: 'fadeIn 0.3s ease' },
    header: { 
      display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
      marginBottom: '25px', background: '#1e1b2e', padding: '15px 20px', 
      borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)' 
    },
    headerLeft: { display: 'flex', alignItems: 'center', gap: '15px' },
    backBtn: { 
      background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', 
      color: '#ccc', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' 
    },
    title: { margin: 0, fontSize: '1.4rem', fontWeight: '600', color: '#fff' },
    subTitle: { margin: 0, fontSize: '0.85rem', color: '#9ca3af' },
    badge: { 
      background: 'rgba(16, 185, 129, 0.15)', color: '#34d399', 
      padding: '4px 12px', borderRadius: '99px', fontSize: '0.85rem', fontWeight: 'bold' 
    },
    
    // KPI Grid
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' },
    card: { 
      background: '#1e1b2e', padding: '20px', borderRadius: '12px', 
      border: '1px solid rgba(255,255,255,0.05)', boxShadow: '0 4px 6px rgba(0,0,0,0.2)' 
    },
    label: { color: '#9ca3af', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' },
    value: { fontSize: '1.8rem', fontWeight: '700', color: '#fff', margin: 0 },
    
    // Table
    tableWrapper: { 
      background: '#1e1b2e', borderRadius: '12px', overflow: 'hidden', 
      border: '1px solid rgba(255,255,255,0.05)' 
    },
    table: { width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', textAlign: 'left' },
    th: { background: 'rgba(255,255,255,0.03)', padding: '12px 16px', color: '#9ca3af', borderBottom: '1px solid rgba(255,255,255,0.1)' },
    td: { padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.05)', color: '#e5e7eb' },
    rowNormal: { cursor: 'pointer', transition: 'background 0.1s' },
    rowAnomaly: { cursor: 'pointer', background: 'rgba(239, 68, 68, 0.1)' },
    
    // Expanded Metadata
    metaBox: { 
      padding: '15px', background: '#111', margin: '0', 
      borderRadius: '8px', border: '1px solid #333' 
    },
    pre: { color: '#79f0c6', fontSize: '0.8rem', margin: 0, overflowX: 'auto' }
  };

  if (loading) return <div style={{padding:'40px', textAlign:'center', color:'#888'}}>Loading Analysis...</div>;

  return (
    <div style={s.container}>
      
      {/* HEADER */}
      <div style={s.header}>
        <div style={s.headerLeft}>
          <button onClick={onBack} style={s.backBtn}>← Back</button>
          <div>
            <h1 style={s.title}>{run.name}</h1>
            <p style={s.subTitle}>Analyzed on {new Date(run.createdAt).toLocaleDateString()}</p>
          </div>
        </div>
        <span style={s.badge}>{run.status}</span>
      </div>

      {/* KPI CARDS */}
      <div style={s.grid}>
        <div style={s.card}>
          <p style={s.label}>Total Events</p>
          <p style={s.value}>{totalEvents}</p>
        </div>
        <div style={s.card}>
          <p style={s.label}>Anomalies Found</p>
          <p style={{...s.value, color: '#ef4444'}}>{anomalyCount}</p>
        </div>
        <div style={s.card}>
          <p style={s.label}>Anomaly Rate</p>
          <p style={{...s.value, color: '#f59e0b'}}>{anomalyRate}%</p>
        </div>
        <div style={s.card}>
          <p style={s.label}>Status</p>
          <p style={{...s.value, color: '#10b981'}}>Done</p>
        </div>
      </div>

      {/* CHARTS */}
      {/* If events are empty, charts will be empty. We check length just in case */}
      {totalEvents > 0 ? (
          <LogRunCharts events={events} />
      ) : (
          <p style={{textAlign:'center', color:'#666', padding:'20px'}}>No event data available to chart.</p>
      )}

      {/* DETAILED TABLE */}
      <div style={s.tableWrapper}>
        <table style={s.table}>
          <thead>
            <tr>
              <th style={s.th}>Time</th>
              <th style={s.th}>Resource</th>
              <th style={s.th}>Amount</th>
              <th style={s.th}>Risk Status</th>
              <th style={s.th}>Details</th>
            </tr>
          </thead>
          <tbody>
            {events.map((evt) => {
              const isAnomaly = evt.risk > 0.6;
              return (
                <React.Fragment key={evt._id || Math.random()}>
                  <tr 
                    onClick={() => toggleRow(evt._id)}
                    style={isAnomaly ? s.rowAnomaly : s.rowNormal}
                  >
                    <td style={s.td}>{evt.ts ? new Date(evt.ts).toLocaleTimeString() : '-'}</td>
                    <td style={s.td}>
                      <span style={{background: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: '4px', fontSize: '0.8rem'}}>
                        {evt.resource_type}
                      </span>
                      <br/>
                      <span style={{fontSize:'0.75rem', color:'#888'}}>{evt.resource_id}</span>
                    </td>
                    <td style={s.td}>{evt.amount}</td>
                    <td style={s.td}>
                       {isAnomaly ? (
                         <span style={{color: '#ef4444', fontWeight:'bold'}}>ANOMALY ({evt.risk?.toFixed(2)})</span>
                       ) : (
                         <span style={{color: '#10b981'}}>Normal</span>
                       )}
                    </td>
                    <td style={{...s.td, textAlign:'center'}}>
                      {expandedRows[evt._id] ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
                    </td>
                  </tr>
                  
                  {expandedRows[evt._id] && (
                    <tr>
                      <td colSpan="5" style={{padding: '10px 20px', background: '#161229', borderBottom: '1px solid rgba(255,255,255,0.05)'}}>
                        <div style={s.metaBox}>
                          <h4 style={{marginTop:0, fontSize:'0.8rem', color:'#aaa', marginBottom:'5px'}}>RAW DATA & METADATA</h4>
                          <pre style={s.pre}>
                            {JSON.stringify({ 
                              user: evt.user_hash, 
                              meta: evt.metadata,
                              raw_risk: evt.risk 
                            }, null, 2)}
                          </pre>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              )})}
          </tbody>
        </table>
      </div>
    </div>
  );
}