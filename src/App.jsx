import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [role, setRole] = useState('user'); // Текущая роль: user (Заявитель) или admin (Модератор)
  const [apps, setApps] = useState([]);
  const [formData, setFormData] = useState({ title: '', description: '', budget: '', stage: 'Идея' });
  const [message, setMessage] = useState('');

  // Загрузка заявок с бэкенда
  const fetchApplications = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/applications');
      const data = await res.json();
      setApps(data);
    } catch (error) {
      console.error("Ошибка при получении данных:", error);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  // Обработка отправки формы стартапа
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(data.message);
        setFormData({ title: '', description: '', budget: '', stage: 'Идея' });
        fetchApplications();
      } else {
        setMessage(data.error);
      }
    } catch (error) {
      setMessage("Не удалось отправить заявку");
    }
  };

  // Изменение статуса модератором
  const handleStatusChange = async (id, newStatus) => {
    try {
      await fetch(`http://localhost:5000/api/applications/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      fetchApplications();
    } catch (error) {
      console.error("Не удалось обновить статус");
    }
  };

  return (
    <div className="container">
      <header>
        <h2>Astana Innovations — Платформа стартапов</h2>
        <button className="role-toggle" onClick={() => setRole(role === 'user' ? 'admin' : 'user')}>
          Режим: {role === 'user' ? 'Заявитель' : 'Модератор'}
        </button>
      </header>

      {message && <div style={{padding: '10px', background: '#e6f4ea', marginBottom: '20px', borderRadius: '4px'}}>{message}</div>}

      {role === 'user' ? (
        <div className="form-card">
          <h3>Подача заявки на участие в инновационной экосистеме</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Название стартап-проекта *</label>
              <input type="text" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} required />
            </div>
            <div className="form-group">
              <label>Краткое описание идеи *</label>
              <textarea rows="4" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} required></textarea>
            </div>
            <div className="form-group">
              <label>Необходимый объем финансирования (в тенге) *</label>
              <input type="number" value={formData.budget} onChange={(e) => setFormData({...formData, budget: e.target.value})} required />
            </div>
            <div className="form-group">
              <label>Текущая стадия разработки *</label>
              <select value={formData.stage} onChange={(e) => setFormData({...formData, stage: e.target.value})}>
                <option value="Идея">Идея</option>
                <option value="MVP">MVP (Прототип)</option>
                <option value="Продукт">Готовый продукт</option>
              </select>
            </div>
            <button type="submit" className="btn-submit">Отправить проект на рассмотрение</button>
          </form>
        </div>
      ) : (
        <div>
          <h3>Панель модератора: Входящие стартап-заявки</h3>
          <div className="app-list">
            {apps.map((item) => (
              <div className="app-card" key={item.id} style={{borderLeftColor: item.status === 'Одобрено' ? '#00875a' : item.status === 'Отклонено' ? '#bf2600' : '#ffab00'}}>
                <h4>{item.title}</h4>
                <p>{item.description}</p>
                <p><strong>Бюджет:</strong> {item.budget} KZT | <strong>Стадия:</strong> {item.stage}</p>
                <div style={{marginTop: '10px'}}>
                  <span className={`status-badge ${item.status === 'Одобрено' ? 'status-approved' : item.status === 'Отклонено' ? 'status-rejected' : 'status-pending'}`}>{item.status}</span>
                </div>
                {item.status === 'На рассмотрении' && (
                  <div style={{marginTop: '15px', display: 'flex', gap: '10px'}}>
                    <button onClick={() => handleStatusChange(item.id, 'Одобрено')} style={{background: '#00875a', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer'}}>Одобрить</button>
                    <button onClick={() => handleStatusChange(item.id, 'Отклонено')} style={{background: '#bf2600', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer'}}>Отклонить</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;