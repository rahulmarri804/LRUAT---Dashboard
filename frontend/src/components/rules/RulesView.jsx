import React, { useEffect, useState } from "react";
import { apiFetch } from "../../api/client.js";
import { Edit2, X, Save } from "lucide-react";  

export default function RulesView() {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [editingRule, setEditingRule] = useState(null);

  const fetchRules = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch("/rules");
      setRules(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message || "Failed to load rules");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRules();
  }, []);

  const handleToggle = async (rule) => {
    try {
      const newStatus = !rule.enabled;
      setRules(prev => prev.map(r => r._id === rule._id ? { ...r, enabled: newStatus } : r));
      await apiFetch(`/rules/${rule._id}`, {
        method: "PATCH",
        body: { enabled: newStatus }
      });
    } catch (e) {
      setError("Failed to update rule");
      fetchRules();
    }
  };

  const openEdit = (rule) => {
    setEditingRule({ ...rule });
  };
  const handleSave = async (e) => {
    e.preventDefault();
    if (!editingRule) return;

    try {
      setRules(prev => prev.map(r => r._id === editingRule._id ? editingRule : r));
      
      await apiFetch(`/rules/${editingRule._id}`, {
        method: "PATCH",
        body: { 
            predicate: editingRule.predicate,
            points: Number(editingRule.points)
        }
      });
      setEditingRule(null); 
    } catch (err) {
      setError("Failed to save changes");
      fetchRules();
    }
  };

  const s = {
    modalBackdrop: {
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      zIndex: 1000, backdropFilter: 'blur(4px)'
    },
    modal: {
      backgroundColor: '#1e1b2e', padding: '30px', borderRadius: '12px',
      width: '500px', border: '1px solid rgba(255,255,255,0.1)',
      boxShadow: '0 20px 50px rgba(0,0,0,0.5)'
    },
    modalHeader: {
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)',
        paddingBottom: '10px'
    },
    label: { display: 'block', color: '#9ca3af', fontSize: '0.9rem', marginBottom: '8px' },
    input: {
        width: '100%', padding: '10px', backgroundColor: '#111', border: '1px solid #444',
        color: '#fff', borderRadius: '6px', marginBottom: '20px', fontSize: '0.95rem'
    },
    btnGroup: { display: 'flex', justifyContent: 'flex-end', gap: '10px' }
  };

  return (
    <div className="grid-1">
      <div className="card">
        <div className="card-header">
          <h2>Anomaly Detection Rules</h2>
          <button className="btn ghost-btn small" onClick={fetchRules}>
            Refresh
          </button>
        </div>
        
        {error && <p className="error-text">{error}</p>}
        
        {loading ? (
          <div style={{padding: '20px', color: '#888'}}>Loading rules...</div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th style={{width: '90px'}}>Active</th>
                  <th>Rule Name</th>
                  <th>Resource</th>
                  <th>Logic (Predicate)</th>
                  <th>Points</th>
                  <th style={{textAlign: 'right'}}>Edit</th>
                </tr>
              </thead>
              <tbody>
                {rules.map((r) => (
                  <tr key={r._id} style={{ opacity: r.enabled ? 1 : 0.5 }}>
                    <td>
                      <button 
                        onClick={() => handleToggle(r)}
                        className={`btn small`}
                        style={{ 
                            fontSize: '0.7rem', padding: '4px 8px', 
                            background: r.enabled ? '#10b981' : 'rgba(255,255,255,0.1)',
                            color: r.enabled ? '#1a1a1a' : '#888',
                        }}
                      >
                        {r.enabled ? "ON" : "OFF"}
                      </button>
                    </td>
                    <td style={{fontWeight: 'bold', color: '#fff'}}>{r.name}</td>
                    <td><span className="code">{r.resource_type}</span></td>
                    <td style={{fontFamily: 'monospace', color: '#a3a6b1', fontSize: '0.85rem'}}>
                        {r.predicate}
                    </td>
                    <td style={{fontWeight: 'bold', color: '#f59e0b'}}>{r.points}</td>
                    <td style={{textAlign: 'right'}}>
                        <button 
                            onClick={() => openEdit(r)}
                            className="btn ghost-btn small"
                            style={{padding: '6px', borderRadius: '6px'}}
                        >
                            <Edit2 size={16} />
                        </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editingRule && (
        <div style={s.modalBackdrop}>
            <div style={s.modal}>
                <div style={s.modalHeader}>
                    <h2 style={{margin:0, fontSize:'1.2rem'}}>Edit Rule</h2>
                    <button onClick={() => setEditingRule(null)} style={{background:'none', border:'none', color:'#888', cursor:'pointer'}}>
                        <X size={24} />
                    </button>
                </div>
                
                <form onSubmit={handleSave}>
                    <div style={{marginBottom:'15px'}}>
                        <label style={s.label}>Rule Name (Read Only)</label>
                        <input style={{...s.input, opacity:0.6, cursor:'not-allowed'}} value={editingRule.name} disabled />
                    </div>

                    <div style={{marginBottom:'15px'}}>
                        <label style={s.label}>Logic Predicate (JS)</label>
                        <textarea 
                            style={{...s.input, fontFamily:'monospace', minHeight:'80px'}}
                            value={editingRule.predicate}
                            onChange={e => setEditingRule({...editingRule, predicate: e.target.value})}
                        />
                        <p className="helper-text">Example: <code>amount {'>'}= 500 && after_hours</code></p>
                    </div>

                    <div style={{marginBottom:'15px'}}>
                        <label style={s.label}>Risk Points (0.1 - 1.0)</label>
                        <input 
                            type="number" step="0.1" min="0.1" max="1.0"
                            style={s.input}
                            value={editingRule.points}
                            onChange={e => setEditingRule({...editingRule, points: e.target.value})}
                        />
                    </div>

                    <div style={s.btnGroup}>
                        <button type="button" className="btn ghost-btn" onClick={() => setEditingRule(null)}>Cancel</button>
                        <button type="submit" className="btn primary-btn">
                            <Save size={16} style={{marginRight:'5px'}}/> Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
}